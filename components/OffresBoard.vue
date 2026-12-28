<template>
  <div>
    <PageHeader title="Offres d'alternance" :subtitle="resultLabel">
      <template #aside>
        <p v-if="data.nouvelles" class="text-lg leading-snug font-medium">
          {{ data.nouvelles.toLocaleString('fr-FR') }} {{ data.nouvelles > 1 ? 'nouvelles offres' : 'nouvelle offre' }} cette semaine
        </p>
        <p class="text-[15px] text-pretty text-muted">La bonne alternance, {{ lastSyncLabel }}.</p>
      </template>
    </PageHeader>

    <div class="lg:grid lg:grid-cols-[270px_minmax(0,1fr)]">
      <!-- Filtres server-side : chaque ref est reflété dans l'URL (partageable)
           et repasse par GET /api/offres via la query réactive. -->
      <div class="border-b lg:border-r lg:border-b-0">
        <button
          type="button"
          class="app-x flex h-[52px] w-full items-center justify-between text-[15px] font-medium lg:hidden"
          :aria-expanded="filtersOpen"
          aria-controls="offres-filtres"
          @click="filtersOpen = !filtersOpen"
        >
          Filtrer les offres
          <Icon name="i-pixel-angle-down-solid" class="size-[18px] transition-transform" :class="{ 'rotate-180': filtersOpen }" />
        </button>
        <div id="offres-filtres" class="app-x space-y-7 py-7" :class="{ 'max-lg:hidden': !filtersOpen }">
          <FormField label="Titre ou entreprise">
            <div class="relative">
              <Icon name="i-pixel-search" class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input v-model="q" placeholder="Rechercher" aria-label="Rechercher un titre ou une entreprise" class="h-11 bg-background pl-9 md:text-[15px]" />
            </div>
          </FormField>
          <FormField label="Ville ou code postal">
            <!-- Champ de saisie + liste (pièces `Combobox*`) : `ignore-filter`, la
                 liste est déjà filtrée par l'API. Le champ est la primitive Reka et
                 non le `ComboboxInput` de `components/ui`, pensé pour l'intérieur de
                 la liste (loupe et trait bas imposés). -->
            <Combobox
              :model-value="selectedVille"
              ignore-filter
              @update:model-value="onVilleSelect"
              @update:open="onVilleOpenChange"
            >
              <ComboboxAnchor class="relative w-full">
                <Icon
                  :name="villeStatus === 'pending' ? 'i-pixel-circle-notch-solid' : 'i-pixel-location-pin-solid'"
                  class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  :class="{ 'animate-spin': villeStatus === 'pending' }"
                />
                <ComboboxInputPrimitive
                  v-model="villeInputText"
                  :display-value="villeDisplayValue"
                  placeholder="Lille"
                  aria-label="Filtrer par ville"
                  class="placeholder:text-muted-foreground border-input h-11 w-full min-w-0 rounded-md border bg-background py-1 pr-9 pl-9 text-base transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 md:text-[15px]"
                  @input="onVilleInput"
                />
                <button
                  v-if="selectedVille"
                  type="button"
                  aria-label="Effacer la ville"
                  class="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  @click="clearVille"
                >
                  <Icon name="i-pixel-times-solid" class="size-4" />
                </button>
                <ComboboxTrigger
                  v-else
                  tabindex="-1"
                  aria-label="Afficher les villes"
                  class="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground"
                >
                  <Icon name="i-pixel-angle-down-solid" class="size-4" />
                </ComboboxTrigger>
              </ComboboxAnchor>
              <ComboboxList align="start" class="w-(--reka-popper-anchor-width) min-w-56">
                <ComboboxEmpty>Aucun résultat</ComboboxEmpty>
                <ComboboxViewport class="p-1">
                  <ComboboxItem v-for="item in villeItems" :key="item.label" :value="item">
                    <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                    <span class="text-sm text-muted">{{ item.total }}</span>
                    <ComboboxItemIndicator class="ml-0">
                      <Icon name="i-pixel-check-solid" />
                    </ComboboxItemIndicator>
                  </ComboboxItem>
                </ComboboxViewport>
              </ComboboxList>
            </Combobox>
          </FormField>
          <FormField label="Date de publication">
            <Popover>
              <PopoverTrigger as-child>
                <Button
                  variant="outline"
                  class="h-11 w-full justify-start text-[15px] font-normal"
                  aria-label="Filtrer par période de publication"
                >
                  <Icon name="i-pixel-calendar-alt-solid" />
                  {{ periodeLabel }}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" side="bottom" :side-offset="8" class="w-auto p-0">
                <div class="p-3 space-y-3">
                  <!-- Calendrier en français par sa prop `locale` : mois, jours et
                       libellés d'accessibilité ne dépendent d'aucun contexte injecté.
                       `periodeLabel` (bouton déclencheur) est formaté à part, via
                       `Intl.DateTimeFormat`. -->
                  <RangeCalendar
                    v-model="calendarModel"
                    locale="fr-FR"
                    :number-of-months="numberOfMonths"
                    :week-starts-on="1"
                    class="p-0"
                  />
                  <div class="flex justify-end border-t border-[var(--ui-border)] pt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      :disabled="!dateDebut && !dateFin"
                      @click="clearPeriode"
                    >
                      Effacer
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </FormField>
          <FacetList v-if="!readonly" v-model="statut" label="Mon suivi" :items="statutItems" />
          <FacetList v-model="typeContrat" label="Contrat" :items="contratItems" />
          <label class="flex items-center gap-2.5 text-[15px]">
            <Checkbox v-model="inclureExpirees" />
            Inclure les offres expirées
          </label>
          <Button v-if="hasActiveFilters" variant="outline" class="h-11 w-full text-[15px]" @click="clearFilters">
            Effacer les filtres
          </Button>
        </div>
      </div>

      <div class="min-w-0">
        <!-- « Mes candidatures » = filtre statut=candidate (ADR-0004) : l'onglet
             pilote le même ref que le filtre de suivi, aucune vue séparée. -->
        <div v-if="!readonly" class="app-tabs" role="group" aria-label="Toutes les offres ou mes candidatures">
          <button type="button" class="app-tab" :class="{ on: statut !== 'candidate' }" :aria-pressed="statut !== 'candidate'" @click="statut = ''">
            Toutes les offres
          </button>
          <button type="button" class="app-tab" :class="{ on: statut === 'candidate' }" :aria-pressed="statut === 'candidate'" @click="statut = 'candidate'">
            Mes candidatures
          </button>
        </div>

        <Alert v-if="error" variant="destructive" class="app-alert">
          <AlertTitle>{{ error.statusMessage ?? 'Erreur de chargement' }}</AlertTitle>
          <AlertDescription v-if="errorDetail(error)">{{ errorDetail(error) }}</AlertDescription>
        </Alert>

        <EmptyState v-if="!offres.length" class="border-t-0 border-b" :text="emptyLabel" icon="briefcase" />
        <!-- Tableau server-side (ADR-0004) : les données arrivent déjà filtrées et
             paginées. Quand il est étroit, lieu, contrat et date passent sous le titre. -->
        <div v-else class="@container border-b">
          <Table class="table-fixed" :aria-busy="status === 'pending'">
            <!-- Chargement : trait animé sous l'en-tête, les lignes restent en place. -->
            <TableHeader
              class="relative"
              :class="{ 'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:animate-pulse after:bg-primary': status === 'pending' }"
            >
              <TableRow class="hover:bg-transparent">
                <TableHead>Offre</TableHead>
                <TableHead class="w-[17%] @max-2xl:hidden">Lieu</TableHead>
                <TableHead class="w-[17%] @max-2xl:hidden">Contrat</TableHead>
                <TableHead class="w-[14%] @max-2xl:hidden">Publiée</TableHead>
                <TableHead v-if="!readonly" class="w-[150px] xl:w-[190px]">Suivi</TableHead>
                <TableHead v-else class="w-24"><span class="sr-only">Lien</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="offre in offres" :key="offre.id" class="cursor-pointer" @click="openOffre($event, offre)">
                <TableCell class="whitespace-normal">
                  <!-- Lien (et pas seulement la ligne cliquable) : navigation au clavier,
                       ouverture dans un nouvel onglet. -->
                  <NuxtLink
                    :to="offrePath(offre.id)"
                    class="text-[17px] leading-snug font-medium break-words hover:underline hover:underline-offset-4"
                    @click="rememberListQuery"
                  >
                    {{ offre.titre }}
                  </NuxtLink>
                  <Badge v-if="offre.statut === 'expiree'" class="ml-2">Expirée</Badge>
                  <span class="block text-muted">{{ offre.entreprise ?? 'Entreprise non précisée' }}</span>
                  <span class="block text-muted @2xl:hidden">
                    {{ [offre.ville ?? offre.lieu, formatDureeMois(offre.dureeMois), formatDayRelative(offre.datePublication ?? offre.firstSeen).toLowerCase()].filter(Boolean).join(', ') }}
                  </span>
                </TableCell>
                <TableCell class="whitespace-normal @max-2xl:hidden">
                  {{ offre.ville ?? offre.lieu ?? 'Non précisé' }}
                  <span v-if="offre.codePostal" class="block text-sm text-muted">{{ offre.codePostal }}</span>
                </TableCell>
                <TableCell class="whitespace-normal @max-2xl:hidden">
                  {{ formatDureeMois(offre.dureeMois) ?? (offre.typeContrat ? OFFRE_CONTRAT_META[offre.typeContrat].label : 'Non précisé') }}
                  <span v-if="offre.niveauDiplome" class="block text-sm text-muted">{{ niveauDiplomeLabel(offre.niveauDiplome) }}</span>
                </TableCell>
                <TableCell class="whitespace-normal text-muted @max-2xl:hidden">
                  {{ formatDayRelative(offre.datePublication ?? offre.firstSeen) }}
                </TableCell>
                <TableCell v-if="!readonly">
                  <div class="flex items-center justify-between gap-1">
                    <Badge v-if="offre.monStatut" :variant="CANDIDATURE_STATUT_VARIANT[offre.monStatut]">
                      {{ CANDIDATURE_STATUT_META[offre.monStatut].badge }}
                    </Badge>
                    <Badge v-else-if="offre.nouvelle" variant="brand">Nouveau</Badge>
                    <span v-else class="text-muted">À voir</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger as-child>
                        <Button
                          variant="ghost"
                          size="icon"
                          :loading="statutPending === offre.id"
                          :aria-label="`Actions sur l'offre ${offre.titre}`"
                        >
                          <Icon name="i-pixel-ellipses-horizontal-solid" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          v-for="action in STATUT_ACTIONS"
                          :key="action.statut"
                          :variant="action.destructive ? 'destructive' : 'default'"
                          @select="setStatut(offre, action.statut)"
                        >
                          <Icon :name="action.icon" />
                          {{ action.label }}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <!-- La candidature se fait chez la source (CGU LBA) : lien sortant. -->
                        <DropdownMenuItem as-child>
                          <a :href="offre.url" target="_blank" rel="noopener noreferrer nofollow">
                            <Icon name="i-pixel-external-link-solid" />
                            Voir sur le site source
                          </a>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
                <TableCell v-else class="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    :to="offre.url"
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    :aria-label="`Voir l'offre ${offre.titre} sur le site source`"
                  >
                    <Icon name="i-pixel-external-link-solid" />
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <Pagination
          v-if="total > limit"
          v-slot="{ page: currentPage }"
          v-model:page="page"
          :total="total"
          :items-per-page="limit"
          :sibling-count="1"
          class="px-5 py-6"
        >
          <PaginationContent v-slot="{ items }" class="flex-wrap justify-center gap-1.5">
            <PaginationPrevious size="icon" class="size-11" aria-label="Page précédente">
              <Icon name="i-pixel-angle-left-solid" />
            </PaginationPrevious>
            <template v-for="(item, index) in items" :key="index">
              <PaginationItem
                v-if="item.type === 'page'"
                :value="item.value"
                class="size-11 border-0 bg-muted text-[15px] font-medium shadow-none hover:bg-accented"
                :class="{ '!bg-foreground !text-background': item.value === currentPage }"
              >
                {{ item.value }}
              </PaginationItem>
              <PaginationEllipsis v-else :index="index" class="max-sm:hidden">
                <Icon name="i-pixel-ellipses-horizontal-solid" class="size-4" />
              </PaginationEllipsis>
            </template>
            <PaginationNext size="icon" class="size-11" aria-label="Page suivante">
              <Icon name="i-pixel-angle-right-solid" />
            </PaginationNext>
          </PaginationContent>
        </Pagination>

        <!-- Attribution LBA : encart permanent exigé par les CGU (ADR-0004 § CGU). -->
        <p class="app-x py-6 text-[15px] text-pretty text-muted" :class="{ 'border-t': total > limit }">
          Offres fournies par
          <a
            href="https://labonnealternance.apprentissage.beta.gouv.fr"
            target="_blank"
            rel="noopener noreferrer"
            class="underline underline-offset-4 hover:text-foreground"
          >La bonne alternance</a>
          (API Apprentissage, Mission interministérielle pour l'apprentissage), mises à jour chaque nuit.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { type DateValue, parseDate } from '@internationalized/date'
import { breakpointsTailwind } from '@vueuse/core'
import { ComboboxInput as ComboboxInputPrimitive, type DateRange } from 'reka-ui'
import { toast } from 'vue-sonner'
import type { BadgeVariants } from '~/components/ui/badge'
import type { CandidatureStatut, OffreContratType, OffreStatut } from '~/shared/utils/enums'
import {
  CANDIDATURE_STATUT_META,
  formatVilleOption,
  OFFRE_CONTRAT_META,
  formatDureeMois,
  niveauDiplomeLabel,
  OFFRE_PAGE_SIZE,
  offreListFiltersFrom,
  offreListQueryFrom,
  type OffreListFilters,
  type OffreVilleOption
} from '~/shared/utils/offres'
import { formatDayLong, formatDayRelative, formatHourFr } from '~/shared/utils/dates'
import { spacePrefixOf } from '~/shared/utils/auth-redirect'

/**
 * Tableau des offres, partagé entre les deux espaces (ADR-0001) :
 * `/alternant/offres` le rend en mode complet, `/tuteur/offres` en mode
 * `readonly` — consultation pure, sans onglet « Mes candidatures », sans
 * filtre ni colonne de statut de candidature et sans menu d'actions (les
 * statuts sont personnels à l'apprenant, un tuteur ne candidate pas).
 */
const props = defineProps<{ readonly?: boolean }>()

// Item de l'enveloppe { items, total, page, limit, lastSync } de GET /api/offres.
interface OffreListItem {
  id: string
  url: string
  titre: string
  entreprise: string | null
  lieu: string | null
  ville: string | null
  codePostal: string | null
  typeContrat: OffreContratType | null
  niveauDiplome: string | null
  dureeMois: number | null
  romeCodes: string[]
  datePublication: string | null
  dateExpiration: string | null
  statut: OffreStatut
  firstSeen: string
  monStatut: CandidatureStatut | null
  nouvelle: boolean
}

interface OffreListResponse {
  items: OffreListItem[]
  total: number
  page: number
  limit: number
  lastSync: string | null
  /** Offres actives repérées depuis moins de OFFRE_NOUVEAUTE_JOURS jours, sans suivi. */
  nouvelles: number
  /** Nombre d'offres par valeur de filtre, les autres filtres restant appliqués. */
  facets: {
    typeContrat: Partial<Record<OffreContratType, number>>
    statut: Partial<Record<CandidatureStatut, number>>
  }
}

const route = useRoute()
const router = useRouter()

// ─── Filtres : refs initialisés depuis l'URL (lien partageable) ───────────────
const initial = offreListFiltersFrom(route.query)

const q = ref(initial.q)
// `lieu` (`contains` texte libre) n'a plus de champ dans l'interface, remplacé
// par le sélecteur de ville ci-dessous : conservé en lecture seule pour ne pas
// casser un lien `?lieu=…` déjà partagé.
const lieu = ref(initial.lieu)
const typeContrat = ref<OffreContratType | ''>(initial.typeContrat)
// En lecture seule le filtre de statut n'existe pas : un `?statut=` copié
// depuis l'espace apprenant est ignoré plutôt que d'afficher une liste vide.
const statut = ref<CandidatureStatut | ''>(props.readonly ? '' : initial.statut)
const inclureExpirees = ref(initial.inclureExpirees)
const page = ref(initial.page)

// Le champ texte attend la fin de frappe avant de requêter le serveur.
const qDebounced = refDebounced(q, 300)

// ─── Filtre ville (Combobox alimenté par GET /api/offres/villes) ─────────────
interface VilleOption {
  label: string
  /** Code postal exact — c'est la valeur envoyée au filtre serveur. */
  value: string
  total: number
}

// Terme envoyé à l'API : uniquement ce que l'utilisateur tape, liste ouverte.
// Il repart à vide dès qu'une ville est choisie ou que la liste se ferme (la
// liste revient alors aux villes les plus fréquentes).
const villeSearchTerm = ref('')
const villeSearchDebounced = refDebounced(villeSearchTerm, 250)
const villeQuery = computed(() => ({ q: villeSearchDebounced.value }))

const { data: villeData, status: villeStatus } = useFetch<{ items: OffreVilleOption[] }>(
  '/api/offres/villes',
  { query: villeQuery, default: () => ({ items: [] }) }
)

const villeItems = computed<VilleOption[]>(() =>
  villeData.value.items.map((v) => ({
    label: formatVilleOption(v.ville, v.codePostal),
    value: v.codePostal,
    total: v.total
  }))
)

// Le modèle porte l'item entier (pas seulement le code postal) : le libellé
// affiché dans le champ (`villeDisplayValue`) vient alors de
// `selectedVille.value.label` même si l'item n'est plus dans `villeItems`
// (liste revenue à une recherche vide) — cas de l'arrivée directe ci-dessous.
const selectedVille = ref<VilleOption | null>(null)

// Arrivée directe avec `?codePostal=…` : le libellé n'est pas forcément dans
// les 15 villes les plus fréquentes retournées par défaut, on le résout par un
// appel dédié filtré sur ce code postal.
if (initial.codePostal) {
  const { data: initialVilleData } = await useFetch<{ items: OffreVilleOption[] }>(
    '/api/offres/villes',
    { query: { q: initial.codePostal }, default: () => ({ items: [] }) }
  )
  const match = initialVilleData.value.items.find((v) => v.codePostal === initial.codePostal)
  selectedVille.value = match
    ? { label: formatVilleOption(match.ville, match.codePostal), value: match.codePostal, total: match.total }
    : { label: initial.codePostal, value: initial.codePostal, total: 0 }
}

const codePostal = computed(() => selectedVille.value?.value ?? '')

// Texte du champ : libellé de la ville choisie, ou saisie en cours. Reka le
// remet au libellé (`villeDisplayValue`) à la fermeture de la liste.
const villeInputText = ref(selectedVille.value?.label ?? '')

function villeDisplayValue(value: unknown): string {
  return (value as VilleOption | null)?.label ?? ''
}

// Événement natif `input` : ne part que sur une frappe, pas quand Reka réécrit
// le champ avec le libellé de la ville choisie.
function onVilleInput(event: Event) {
  villeSearchTerm.value = (event.target as HTMLInputElement).value
}

function onVilleSelect(value: unknown) {
  selectedVille.value = value as VilleOption | null
  villeSearchTerm.value = ''
}

function onVilleOpenChange(open: boolean) {
  if (!open) villeSearchTerm.value = ''
}

function clearVille() {
  selectedVille.value = null
  villeSearchTerm.value = ''
  villeInputText.value = ''
}

// ─── Filtre période (RangeCalendar, popover) ─────────────────────────────────
function dateValueFrom(value: string): DateValue | undefined {
  return value ? parseDate(value) : undefined
}

const dateDebut = ref(initial.dateDebut)
const dateFin = ref(initial.dateFin)

// État propre au calendrier : reflète chaque clic (y compris une sélection en
// cours, borne de fin non posée) sans le répercuter tout de suite sur les
// filtres/la requête — `dateDebut`/`dateFin` ne sont mis à jour que lorsque la
// plage est complète (borne de fin posée, éventuellement égale à la borne de
// début pour une plage d'un seul jour).
// `shallowRef` : un `ref` profond déballerait les `CalendarDate` (classes à
// champs privés) et le type ne correspondrait plus à `DateRange`.
const calendarModel = shallowRef<DateRange>({
  start: dateValueFrom(initial.dateDebut),
  end: dateValueFrom(initial.dateFin)
})

watch(calendarModel, (value) => {
  if (!value?.start || !value?.end) return
  dateDebut.value = value.start.toString()
  dateFin.value = value.end.toString()
})

function clearPeriode() {
  calendarModel.value = { start: undefined, end: undefined }
  dateDebut.value = ''
  dateFin.value = ''
}

const isSmAndUp = useBreakpoints(breakpointsTailwind).greaterOrEqual('sm')
const numberOfMonths = computed(() => (isSmAndUp.value ? 2 : 1))

const anneeCourante = new Date().getFullYear()

/** `forcerAnnee` : la borne de fin porte toujours l'année, celle de début uniquement si elle diffère de l'année courante. */
function formatBorne(date: DateValue, forcerAnnee: boolean): string {
  const jsDate = new Date(date.year, date.month - 1, date.day)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: forcerAnnee || date.year !== anneeCourante ? 'numeric' : undefined
  }).format(jsDate)
}

const periodeLabel = computed(() => {
  if (!dateDebut.value || !dateFin.value) return 'Toutes les dates'
  return `Du ${formatBorne(parseDate(dateDebut.value), false)} au ${formatBorne(parseDate(dateFin.value), true)}`
})

const filters = computed<OffreListFilters>(() => ({
  page: page.value,
  q: qDebounced.value,
  lieu: lieu.value,
  codePostal: codePostal.value,
  dateDebut: dateDebut.value,
  dateFin: dateFin.value,
  typeContrat: typeContrat.value,
  statut: statut.value,
  inclureExpirees: inclureExpirees.value
}))

// Tout changement de filtre ramène à la première page. Déclaré AVANT le
// useFetch : ce watcher s'exécute d'abord, la query part avec page=1.
watch(
  [qDebounced, typeContrat, statut, inclureExpirees, codePostal, dateDebut, dateFin],
  () => { page.value = 1 }
)

const query = computed(() => offreListQueryFrom(filters.value))

// URL partageable : la query minimale est reflétée sans recharger la page.
watch(query, (value) => { router.replace({ query: value }) })

const { data, status, error, refresh } = await useFetch<OffreListResponse>(
  '/api/offres',
  {
    query,
    default: () => ({ items: [], total: 0, page: 1, limit: OFFRE_PAGE_SIZE, lastSync: null, nouvelles: 0, facets: { typeContrat: {}, statut: {} } })
  }
)

const offres = computed(() => data.value.items)
const total = computed(() => data.value.total)
const limit = computed(() => data.value.limit)

// ─── Filtres à choix unique (miroirs d'enums de shared/utils, jamais @prisma/client) ───
const filtersOpen = ref(false)

const contratItems = computed(() =>
  (Object.keys(OFFRE_CONTRAT_META) as OffreContratType[]).map((value) => ({
    value,
    label: OFFRE_CONTRAT_META[value].label,
    count: data.value.facets.typeContrat[value] ?? 0
  }))
)

const statutItems = computed(() =>
  (Object.keys(CANDIDATURE_STATUT_META) as CandidatureStatut[]).map((value) => ({
    value,
    label: CANDIDATURE_STATUT_META[value].label,
    count: data.value.facets.statut[value] ?? 0
  }))
)

// ─── Page détail (clic sur une ligne ou sur le titre) ────────────────────────
// Le préfixe d'espace vient de la route : le même tableau sert /alternant et
// /tuteur. La requête de la liste (filtres, page) est mémorisée pour que le
// fil d'Ariane de la page détail ramène exactement au même tableau.
const offresPrefix = computed(() => `${spacePrefixOf(route.path) ?? '/alternant'}/offres`)
const listQuery = useOffresListQuery()

function offrePath(id: string): string {
  return `${offresPrefix.value}/${id}`
}

function rememberListQuery() {
  listQuery.value = route.query as Record<string, string>
}

// Clic sur la ligne, hors liens et boutons : ceux-ci gardent leur action propre
// (titre, « Voir l'offre », menu d'actions).
function openOffre(event: MouseEvent, offre: OffreListItem) {
  if ((event.target as HTMLElement).closest('a, button')) return
  rememberListQuery()
  navigateTo(offrePath(offre.id))
}

const CANDIDATURE_STATUT_VARIANT: Record<CandidatureStatut, BadgeVariants['variant']> = {
  vue: 'secondary',
  candidate: 'success',
  rejetee: 'destructive'
}

const hasActiveFilters = computed(() =>
  Boolean(
    q.value.trim() || lieu.value.trim() || typeContrat.value || statut.value
    || codePostal.value || dateDebut.value || dateFin.value
  )
)

function clearFilters() {
  q.value = ''
  lieu.value = ''
  typeContrat.value = ''
  statut.value = ''
  clearVille()
  clearPeriode()
}

const resultLabel = computed(() => {
  const n = total.value.toLocaleString('fr-FR')
  if (hasActiveFilters.value) return `${n} ${total.value > 1 ? 'offres correspondent' : 'offre correspond'} à votre recherche.`
  return `${n} ${total.value > 1 ? 'offres ouvertes' : 'offre ouverte'} en ce moment.`
})

const emptyLabel = computed(() =>
  hasActiveFilters.value
    ? 'Aucune offre ne correspond à vos filtres.'
    : 'Aucune offre disponible pour le moment.'
)

const lastSyncLabel = computed(() =>
  data.value.lastSync
    ? `mise à jour le ${formatDayLong(data.value.lastSync)} à ${formatHourFr(data.value.lastSync)}`
    : 'première mise à jour en attente'
)

function errorDetail(err: { data?: { statusMessage?: string }, message?: string }): string | undefined {
  return err.data?.statusMessage || err.message
}

// ─── Actions de statut (menu par ligne, ADR-0004) ────────────────────────────
// Jamais rendues en lecture seule : la colonne Actions est absente des colonnes
// readonly, et POST /api/offres/:id/statut refuse de toute façon un tuteur.
const STATUT_TOAST: Record<CandidatureStatut, string> = {
  vue: 'Offre marquée comme vue',
  candidate: 'Candidature enregistrée',
  rejetee: 'Offre classée sans suite'
}

const statutPending = ref<string | null>(null)

const STATUT_ACTIONS: Array<{ statut: CandidatureStatut, label: string, icon: string, destructive?: boolean }> = [
  { statut: 'vue', label: 'Marquer vue', icon: 'i-pixel-eye-solid' },
  { statut: 'candidate', label: 'J\'ai candidaté', icon: 'i-pixel-plane-solid' },
  { statut: 'rejetee', label: 'Sans suite', icon: 'i-pixel-times-solid', destructive: true }
]

async function setStatut(offre: OffreListItem, nouveauStatut: CandidatureStatut) {
  statutPending.value = offre.id
  try {
    await $fetch(`/api/offres/${offre.id}/statut`, {
      method: 'POST',
      body: { statut: nouveauStatut }
    })
    await refresh()
    toast.success(STATUT_TOAST[nouveauStatut], { description: offre.titre })
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de mettre à jour le statut.')
  } finally {
    statutPending.value = null
  }
}

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string, issues?: Array<{ message: string }> }
  }
  return (
    e.data?.statusMessage
    || e.data?.issues?.[0]?.message
    || e.statusMessage
    || null
  )
}
</script>
