<script setup lang="ts">
import {
  feedItemIcon,
  feedItemLabel,
  relativeTimeFr
} from '~/shared/utils/notifications'
import type {
  NotificationFeed,
  NotificationItem,
  ReminderItem
} from '~/shared/utils/notifications'

definePageMeta({})

const { data, refresh } = await useFetch<NotificationFeed>('/api/notifications', {
  default: () => ({ notifications: [], reminders: [] })
})

const notifications = computed<NotificationItem[]>(() => data.value?.notifications ?? [])
const reminders = computed<ReminderItem[]>(() => data.value?.reminders ?? [])

const unreadCount = computed<number>(
  () => notifications.value.filter((item) => !item.readAt).length
)

// Compteur partagé avec la cloche de la nav. Mis à jour une fois monté
// seulement : au rendu serveur, la cloche (dans la nav) est déjà rendue quand
// cette page s'exécute ; modifier le compteur à ce moment désynchronise le HTML
// serveur de l'hydratation (badge absent côté serveur, présent côté client).
const count = useNotificationCountState()
function syncCount() {
  count.value = unreadCount.value + reminders.value.length
}
watch([unreadCount, reminders], syncCount)
onMounted(syncCount)

// `now` reste nul au rendu serveur : les dates relatives n'apparaissent qu'après
// le montage, ce qui évite tout écart d'hydratation.
const now = ref<Date | null>(null)
onMounted(() => {
  now.value = new Date()
})

function relative(value: string): string {
  return now.value === null ? '' : relativeTimeFr(value, now.value)
}

const opening = ref<string | null>(null)

async function openNotification(item: NotificationItem): Promise<void> {
  opening.value = item.id
  try {
    if (!item.readAt) {
      // Best effort : l'échec du marquage ne doit pas bloquer la navigation.
      await $fetch(`/api/notifications/${item.id}/read`, { method: 'POST' }).catch(
        () => undefined
      )
      item.readAt = new Date().toISOString()
    }
    if (item.link) await navigateTo(item.link)
  } finally {
    opening.value = null
  }
}

const markingAll = ref<boolean>(false)

async function markAllAsRead(): Promise<void> {
  markingAll.value = true
  try {
    await $fetch('/api/notifications/read-all', { method: 'POST' })
    await refresh()
  } finally {
    markingAll.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Notifications"
      subtitle="Vos événements de suivi et vos échéances à traiter."
    >
      <template #actions>
        <Button
          variant="outline"
          :disabled="unreadCount === 0"
          :loading="markingAll"
          @click="markAllAsRead"
        >
          <Icon name="i-pixel-check-circle-solid" />
          Tout marquer comme lu
        </Button>
      </template>
    </PageHeader>

    <!-- Relances : échéances calculées à la volée, en tête et en style distinct -->
    <AppSection v-if="reminders.length > 0" title="À traiter">
      <NuxtLink
        v-for="reminder in reminders"
        :key="reminder.id"
        :to="reminder.link ?? '/notifications'"
        class="app-row relative bg-muted before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary"
      >
        <span class="app-tile bg-background" aria-hidden="true">
          <Icon :name="feedItemIcon(reminder.type)" class="size-[18px]" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-base font-medium">{{ reminder.title }}</span>
          <span class="block text-[15px] text-muted">{{ reminder.body || feedItemLabel(reminder.type) }}</span>
        </span>
        <i class="px-ic px-ic--next text-xs" aria-hidden="true" />
      </NuxtLink>
    </AppSection>

    <!-- Notifications persistées -->
    <AppSection title="Historique" :note="unreadCount ? `${unreadCount} non ${unreadCount > 1 ? 'lues' : 'lue'}` : undefined">
      <EmptyState v-if="notifications.length === 0" text="Aucune notification pour le moment." icon="bell" />
      <button
        v-for="item in notifications"
        v-else
        :key="item.id"
        type="button"
        class="app-row w-full text-left"
        :disabled="opening === item.id"
        @click="openNotification(item)"
      >
        <span class="app-tile relative" aria-hidden="true">
          <Icon :name="feedItemIcon(item.type)" class="size-[18px]" :class="{ 'text-muted': item.readAt }" />
          <span v-if="!item.readAt" class="absolute -top-1 -right-1 size-2.5 rounded-full bg-destructive" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-base" :class="item.readAt ? 'text-muted' : 'font-medium'">
            <span v-if="!item.readAt" class="sr-only">Non lue : </span>{{ item.title }}
          </span>
          <span class="block text-[15px] text-muted">{{ item.body || feedItemLabel(item.type) }}</span>
        </span>
        <span class="shrink-0 text-[15px] text-muted max-sm:hidden">{{ relative(item.createdAt) }}</span>
      </button>
    </AppSection>
  </div>
</template>
