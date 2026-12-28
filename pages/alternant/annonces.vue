<script setup lang="ts">
interface LearnerAnnouncement {
  id: string
  title: string
  body: string
  pinned: boolean
  createdAt: string
  author: { firstName: string, lastName: string }
  readAt: string | null
}

const {
  data: learnerAnnouncements,
  refresh: refreshLearner
} = await useFetch<LearnerAnnouncement[]>('/api/announcements', {
  default: () => []
})

// Marquer comme lues à l'ouverture de la page (best effort).
onMounted(async () => {
  if (!import.meta.client) return
  const unread = (learnerAnnouncements.value ?? []).filter((a) => !a.readAt)
  if (unread.length === 0) return
  await Promise.all(
    unread.map((a) =>
      $fetch(`/api/announcements/${a.id}/read`, { method: 'POST' }).catch(
        () => undefined
      )
    )
  )
  await refreshLearner()
})
</script>

<template>
  <div>
    <PageHeader title="Annonces" subtitle="Les consignes envoyées par votre tuteur." />

    <EmptyState v-if="!learnerAnnouncements.length" class="border-t-0 border-b" text="Vous n'avez reçu aucune annonce." icon="message-dots" />
    <AnnouncementCard
      v-for="item in learnerAnnouncements"
      :key="item.id"
      :title="item.title"
      :body="item.body"
      :author="item.author"
      :created-at="item.createdAt"
      :pinned="item.pinned"
      :unread="!item.readAt"
    />
  </div>
</template>
