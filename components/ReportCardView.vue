<script setup lang="ts">
interface SnapshotCourse {
  title: string
  average: number
  count: number
}

interface SnapshotAttendance {
  total: number
  present: number
  absent: number
  retard: number
  excuse: number
  rate: number | null
}

interface Snapshot {
  courses: SnapshotCourse[]
  overallAverage: number | null
  attendance: SnapshotAttendance
}

const props = defineProps<{
  snapshot: Snapshot
  generalComment?: string | null
}>()

const overallDisplay = computed<string>(() =>
  props.snapshot.overallAverage != null
    ? `${props.snapshot.overallAverage.toLocaleString('fr-FR')}/20`
    : '-'
)

const rateDisplay = computed<string>(() =>
  props.snapshot.attendance.rate != null
    ? `${props.snapshot.attendance.rate} %`
    : '-'
)

const courseBars = computed<Array<{ label: string; value: number }>>(() =>
  props.snapshot.courses.map((c: SnapshotCourse) => ({
    label: c.title,
    value: c.average
  }))
)
</script>

<template>
  <div>
    <div class="app-kpis border-t">
      <StatCard label="Moyenne générale" :value="overallDisplay" highlight />
      <StatCard label="Taux de présence" :value="rateDisplay" />
      <StatCard label="Présences" :value="snapshot.attendance.present" />
      <StatCard label="Absences" :value="snapshot.attendance.absent" />
      <StatCard label="Retards" :value="snapshot.attendance.retard" />
    </div>
    <div class="app-x grid gap-x-12 gap-y-6 py-6 lg:grid-cols-[5fr_3fr]">
      <div>
        <h3 class="mb-4 text-lg font-medium">Moyennes par matière</h3>
        <p v-if="snapshot.courses.length === 0" class="text-base text-muted">Aucune note enregistrée sur la période.</p>
        <BarChart v-else :data="courseBars" :max="20" />
      </div>
      <div v-if="generalComment">
        <h3 class="mb-2 text-lg font-medium">Appréciation</h3>
        <p class="text-base whitespace-pre-line text-muted">{{ generalComment }}</p>
      </div>
    </div>
  </div>
</template>
