<script setup lang="ts">
import type { ReportCardSnapshot } from '~/shared/utils/report-periods'

// Rendu « document » d'un bulletin : tableau de notes plutôt qu'histogramme,
// pour rester lisible à l'impression (export PDF) comme à l'écran. Le rendu
// dashboard (barres) reste assuré par <ReportCardView /> dans les listes.
const props = defineProps<{
  snapshot: ReportCardSnapshot
  generalComment?: string | null
}>()

/** Note formatée à la française : « 14,5 / 20 », tiret si absente. */
function formatAverage(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '-'
  return `${(Math.round(value * 10) / 10).toString().replace('.', ',')} / 20`
}

const overallDisplay = computed<string>(() =>
  formatAverage(props.snapshot.overallAverage)
)

const rateDisplay = computed<string>(() =>
  props.snapshot.attendance.rate !== null ? `${props.snapshot.attendance.rate} %` : '-'
)
</script>

<template>
  <div>
    <!-- Moyennes par cours -->
    <section class="border-b print-avoid-break">
      <h2 class="app-x py-6 text-[22px] leading-[1.15] font-medium">Moyennes par matière</h2>
      <p v-if="snapshot.courses.length === 0" class="app-x border-t py-6 text-base text-muted">
        Aucune note enregistrée sur la période.
      </p>
      <div v-else class="border-t">
        <Table>
          <TableHeader>
            <TableRow class="hover:bg-transparent">
              <TableHead>Matière</TableHead>
              <TableHead class="w-24 text-right">Notes</TableHead>
              <TableHead class="w-32 text-right">Moyenne</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="course in snapshot.courses" :key="course.title">
              <TableCell class="whitespace-normal">{{ course.title }}</TableCell>
              <TableCell class="text-right text-muted">{{ course.count }}</TableCell>
              <TableCell class="text-right font-medium">{{ formatAverage(course.average) }}</TableCell>
            </TableRow>
            <TableRow class="bg-muted">
              <TableCell colspan="2" class="font-medium">Moyenne générale</TableCell>
              <TableCell class="text-right font-medium">{{ overallDisplay }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>

    <!-- Assiduité -->
    <section class="border-b print-avoid-break">
      <h2 class="app-x py-6 text-[22px] leading-[1.15] font-medium">Assiduité</h2>
      <div class="app-kpis border-t border-b-0">
        <StatCard label="Sessions" :value="snapshot.attendance.total" />
        <StatCard label="Présences" :value="snapshot.attendance.present" />
        <StatCard label="Absences" :value="snapshot.attendance.absent" />
        <StatCard label="Retards" :value="snapshot.attendance.retard" />
        <StatCard label="Taux de présence" :value="rateDisplay" />
      </div>
    </section>

    <!-- Appréciation -->
    <section v-if="generalComment" class="app-x border-b py-6 print-avoid-break">
      <h2 class="text-[22px] leading-[1.15] font-medium">Appréciation générale</h2>
      <p class="mt-3 max-w-[680px] text-base whitespace-pre-line text-muted">{{ generalComment }}</p>
    </section>
  </div>
</template>
