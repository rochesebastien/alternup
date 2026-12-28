<script setup lang="ts">
import { spacePrefixOf } from '~/shared/utils/auth-redirect'
import { formatDay } from '~/shared/utils/dates'

/**
 * Liste des conversations : rendu identique pour le tuteur et l'apprenant,
 * partagé par les pages /tuteur/messages et /alternant/messages. Les liens
 * restent dans l'espace courant (préfixe déduit de la route).
 */

interface Person {
  id: string
  firstName: string
  lastName: string
}

interface LastMessage {
  body: string
  createdAt: string
}

interface ConversationSummary {
  id: string
  other: Person
  lastMessage: LastMessage | null
  unread: number
  updatedAt: string
}

const { data: conversationsData } = await useFetch<ConversationSummary[]>(
  '/api/conversations',
  { default: () => [] }
)

// Apprenant suivi (sélecteur de la barre de navigation) : le tuteur ne voit que
// la conversation le concernant. Sans sélection, rien n'est filtré.
const { focusName, filterByFocus } = useLearnerFocus()

const conversations = computed<ConversationSummary[]>(() =>
  filterByFocus(conversationsData.value ?? [], (c) => c.other.id)
)

const route = useRoute()
const space = computed<string>(() => spacePrefixOf(route.path) ?? '/alternant')

function truncate(text: string, max = 80): string {
  return text.length > max ? `${text.slice(0, max)}…` : text
}
</script>

<template>
  <div>
    <PageHeader
      title="Messages"
      :subtitle="space === '/tuteur' ? 'Vos échanges avec vos alternants.' : 'Vos échanges avec votre tuteur.'"
    />

    <EmptyState
      v-if="conversations.length === 0"
      class="border-t-0 border-b"
      :text="focusName ? `Aucune conversation avec ${focusName}.` : 'Aucune conversation pour le moment.'"
      icon="message-dots"
    />
    <div v-else class="-mt-px border-b">
      <NuxtLink v-for="conv in conversations" :key="conv.id" :to="`${space}/messages/${conv.id}`" class="app-row">
        <UserAvatar :person="conv.other" size="lg" />
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-2.5 text-lg font-medium">
            {{ conv.other.firstName }} {{ conv.other.lastName }}
            <span
              v-if="conv.unread > 0"
              class="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-sm text-primary-foreground"
            >{{ conv.unread }}<span class="sr-only"> non lus</span></span>
          </span>
          <span class="block truncate text-base text-muted" :class="{ 'text-foreground': conv.unread > 0 }">
            {{ conv.lastMessage ? truncate(conv.lastMessage.body, 160) : 'Aucun message' }}
          </span>
        </span>
        <time v-if="conv.lastMessage" :datetime="conv.lastMessage.createdAt" class="shrink-0 text-[15px] text-muted">
          {{ formatDay(conv.lastMessage.createdAt) }}
        </time>
        <i class="px-ic px-ic--next text-xs max-sm:hidden" aria-hidden="true" />
      </NuxtLink>
    </div>
  </div>
</template>
