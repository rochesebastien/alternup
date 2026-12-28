<template>
  <div>
    <PageHeader
      title="Mon tuteur"
      subtitle="La personne qui suit votre alternance ou votre stage."
    />

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle>{{ error.statusMessage ?? 'Chargement impossible' }}</AlertTitle>
      <AlertDescription>
        Les informations de votre tuteur n'ont pas pu être chargées. Réessayez plus tard.
      </AlertDescription>
    </Alert>

    <PageLoader v-else-if="status === 'pending'" />

    <EmptyState
      v-else-if="!tutors.length"
      class="border-t-0 border-b"
      text="Aucun tuteur ne vous est rattaché. Demandez une invitation à votre établissement ou à votre entreprise."
      icon="envelope"
    />

    <section v-for="tutor in tutors" v-else :key="tutor.id" class="app-x flex flex-wrap items-center gap-x-8 gap-y-5 border-b py-8">
      <UserAvatar :person="tutor" size="xl" />
      <div class="min-w-0 flex-1 basis-64">
        <h2 class="text-3xl leading-tight font-medium">{{ tutor.firstName }} {{ tutor.lastName }}</h2>
        <a :href="`mailto:${tutor.email}`" class="mt-1 inline-block text-base break-all hover:underline hover:underline-offset-4">{{ tutor.email }}</a>
        <p class="text-[15px] text-muted">Vous suit depuis le {{ formatDayLong(tutor.addedAt) }}.</p>
      </div>
      <div class="app-actions flex flex-wrap gap-2">
        <Button :to="`/alternant/messages/${tutor.conversationId}`">
          <Icon name="i-pixel-message-dots-solid" />
          Envoyer un message
        </Button>
        <Button variant="outline" to="/alternant/visites">
          <Icon name="i-pixel-location-pin-solid" />
          Voir les visites
        </Button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'

/** Miroir du payload de GET /api/me/tutors (interface locale, cf. dashboard). */
interface MyTutor {
  id: string
  firstName: string
  lastName: string
  email: string
  addedAt: string
  conversationId: string
}

const { data, status, error } = await useFetch<MyTutor[]>('/api/me/tutors', {
  default: () => []
})
const tutors = computed(() => data.value ?? [])
</script>
