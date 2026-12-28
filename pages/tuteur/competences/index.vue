<script setup lang="ts">
import type { CompetencyLevel } from '~/shared/utils/enums'
import { toast } from 'vue-sonner'
import { COMPETENCY_LEVEL_OPTIONS } from '~/shared/utils/competencies'

const { user } = useUserSession()

// --- Types ------------------------------------------------------------------
interface CompetencyCell {
  id: string
  label: string
  level: string | null
  comment: string | null
}

interface CompetencyMapDomain {
  id: string
  label: string
  progress: number | null
  competencies: CompetencyCell[]
}

interface CompetencyMap {
  domains: CompetencyMapDomain[]
  overall: number | null
}

interface FrameworkCompetency {
  id: string
  label: string
}

interface FrameworkDomain {
  id: string
  label: string
  competencies: FrameworkCompetency[]
}

interface Learner {
  id: string
  firstName: string
  lastName: string
}

const emptyMap = (): CompetencyMap => ({ domains: [], overall: null })

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return (
    e.data?.statusMessage ||
    e.data?.issues?.[0]?.message ||
    e.statusMessage ||
    null
  )
}

// --- Référentiel -------------------------------------------------------------
const { data: framework, refresh: refreshFramework } = await useFetch<FrameworkDomain[]>(
  '/api/competency-framework',
  { default: () => [] }
)

const newDomainLabel = ref<string>('')
const domainPending = ref<boolean>(false)
const newCompetencyLabel = reactive<Record<string, string>>({})
const competencyPending = reactive<Record<string, boolean>>({})

async function addDomain() {
  const label = newDomainLabel.value.trim()
  if (!label) return
  domainPending.value = true
  try {
    await $fetch('/api/competency-domains', { method: 'POST', body: { label } })
    newDomainLabel.value = ''
    toast.success('Domaine ajouté')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'ajouter le domaine.")
  } finally {
    domainPending.value = false
  }
}

async function removeDomain(id: string) {
  try {
    await $fetch(`/api/competency-domains/${id}`, { method: 'DELETE' })
    toast.success('Domaine supprimé')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer le domaine.')
  }
}

async function addCompetency(domainId: string) {
  const label = (newCompetencyLabel[domainId] ?? '').trim()
  if (!label) return
  competencyPending[domainId] = true
  try {
    await $fetch('/api/competencies', {
      method: 'POST',
      body: { domainId, label }
    })
    newCompetencyLabel[domainId] = ''
    toast.success('Compétence ajoutée')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'ajouter la compétence.")
  } finally {
    competencyPending[domainId] = false
  }
}

async function removeCompetency(id: string) {
  try {
    await $fetch(`/api/competencies/${id}`, { method: 'DELETE' })
    toast.success('Compétence supprimée')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer la compétence.')
  }
}

// --- Évaluation --------------------------------------------------------------
const { data: learners } = await useFetch<Learner[]>(
  () => `/api/tutors/${user.value?.id ?? '_'}/learners`,
  { default: () => [] }
)

const learnerItems = computed<Array<{ label: string; value: string }>>(() =>
  (learners.value ?? []).map((l) => ({
    label: `${l.firstName} ${l.lastName}`,
    value: l.id
  }))
)

// Un seul choix d'apprenant dans l'application : le sélecteur de cette page et
// celui de la barre de navigation pilotent la même valeur. Une pré-sélection
// par l'URL (?student=<id>, depuis la fiche 360°) l'emporte au chargement et
// devient l'apprenant suivi. Elle est posée en middleware : le layout, et sa pastille
// d'apprenant, sont rendus avant le setup de la page.
definePageMeta({
  middleware: (to) => {
    if (typeof to.query.student === 'string') useLearnerFocusId().value = to.query.student
  }
})
const { focusId, setFocus } = useLearnerFocus()

const selectedId = computed<string | undefined>({
  get: () => focusId.value ?? undefined,
  set: (id) => setFocus(id ?? null)
})

const {
  data: evalMap,
  pending: evalPending,
  refresh: refreshEval
} = await useFetch<CompetencyMap>(
  () => (selectedId.value ? `/api/users/${selectedId.value}/competencies` : ''),
  {
    default: emptyMap,
    immediate: !!selectedId.value
  }
)

watch(selectedId, (id) => {
  if (id) refreshEval()
})

const assessPending = reactive<Record<string, boolean>>({})

/**
 * Niveau d'une cellule au format attendu par `Select` (`undefined` = non évalué).
 * Extrait du template à dessein : l'union TS `CompetencyLevel | undefined` y était
 * lue par ESLint comme un filtre Vue 2 (`vue/no-deprecated-filter`).
 */
function cellLevel(level: string | null): CompetencyLevel | undefined {
  return (level ?? undefined) as CompetencyLevel | undefined
}

async function assess(competencyId: string, level: CompetencyLevel) {
  if (!selectedId.value) return
  assessPending[competencyId] = true
  try {
    await $fetch('/api/competency-assessments', {
      method: 'POST',
      body: { competencyId, studentId: selectedId.value, level }
    })
    toast.success('Évaluation enregistrée')
    await refreshEval()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'enregistrer l'évaluation.")
  } finally {
    assessPending[competencyId] = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Compétences" subtitle="Votre référentiel et le niveau de chaque alternant." />

    <div class="app-split">
      <!-- Évaluation -->
      <AppSection title="Évaluation" description="Le niveau est enregistré dès que vous le choisissez.">
        <div class="app-x pb-6">
          <FormField label="Alternant">
            <SearchSelect v-model="selectedId" :items="learnerItems" placeholder="Sélectionner un alternant…" />
          </FormField>
        </div>
        <EmptyState v-if="!selectedId" text="Choisissez un alternant pour évaluer ses compétences." icon="trophy" />
        <PageLoader v-else-if="evalPending" />
        <EmptyState v-else-if="!evalMap?.domains.length" text="Aucun domaine dans le référentiel." icon="trophy" />
        <template v-else>
          <section v-for="domain in evalMap.domains" :key="domain.id" class="border-t">
            <h3 class="app-x bg-muted py-3 text-base font-medium">{{ domain.label }}</h3>
            <div v-for="c in domain.competencies" :key="c.id" class="app-row">
              <span class="min-w-0 flex-1 text-base">{{ c.label }}</span>
              <Select
                :model-value="cellLevel(c.level)"
                @update:model-value="assess(c.id, $event as CompetencyLevel)"
              >
                <!-- Enregistrement en cours : le spinner prend la place du chevron. -->
                <SelectTrigger
                  :class="['w-40 shrink-0 sm:w-44', assessPending[c.id] && '[&>svg:last-child]:hidden']"
                  :aria-label="`Niveau : ${c.label}`"
                >
                  <SelectValue placeholder="Niveau…" />
                  <Icon v-if="assessPending[c.id]" name="i-pixel-circle-notch-solid" class="animate-spin opacity-50" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in COMPETENCY_LEVEL_OPTIONS" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>
        </template>
      </AppSection>

      <!-- Référentiel -->
      <AppSection title="Référentiel" description="Les compétences évaluées, rangées par domaine.">
        <section v-for="domain in framework ?? []" :key="domain.id" class="border-t">
          <div class="app-x flex items-center justify-between gap-4 bg-muted py-2">
            <h3 class="text-base font-medium">{{ domain.label }}</h3>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="destructive-ghost"
                  size="icon-sm"
                  :aria-label="`Supprimer le domaine ${domain.label}`"
                  @click="removeDomain(domain.id)"
                >
                  <Icon name="i-pixel-trash-solid" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Supprimer le domaine</TooltipContent>
            </Tooltip>
          </div>
          <ul>
            <li v-for="c in domain.competencies" :key="c.id" class="app-row !py-1.5">
              <span class="min-w-0 flex-1 text-base">{{ c.label }}</span>
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="destructive-ghost"
                    size="icon-sm"
                    :aria-label="`Supprimer la compétence ${c.label}`"
                    @click="removeCompetency(c.id)"
                  >
                    <Icon name="i-pixel-trash-solid" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Supprimer la compétence</TooltipContent>
              </Tooltip>
            </li>
          </ul>
          <form class="app-x flex items-center gap-2 border-t py-3" @submit.prevent="addCompetency(domain.id)">
            <Input
              v-model="newCompetencyLabel[domain.id]"
              placeholder="Nouvelle compétence…"
              :aria-label="`Nouvelle compétence dans ${domain.label}`"
              class="flex-1"
            />
            <Button type="submit" variant="outline" :loading="competencyPending[domain.id]">Ajouter</Button>
          </form>
        </section>
        <form class="app-x border-t py-5" @submit.prevent="addDomain">
          <FormField label="Ajouter un domaine">
            <div class="flex items-center gap-2">
              <Input v-model="newDomainLabel" placeholder="Nom du domaine…" class="flex-1" />
              <Button type="submit" :loading="domainPending">Ajouter</Button>
            </div>
          </FormField>
        </form>
      </AppSection>
    </div>
  </div>
</template>
