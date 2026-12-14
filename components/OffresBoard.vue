<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader
      title="Offres"
      :subtitle="`${total} ${total > 1 ? 'offres d’alternance' : 'offre d’alternance'}`"
    >
      <template v-if="!readonly" #actions>
        <!-- « Mes candidatures » = filtre statut=candidate (ADR-0004) : l'onglet
             pilote le même ref que le select de statut, aucune vue séparée. -->
        <Tabs v-model="activeTab">
          <TabsList class="h-8" aria-label="Toutes les offres ou mes candidatures">
            <TabsTrigger v-for="tab in viewTabs" :key="tab.value" :value="tab.value" class="px-3 text-xs">
              {{ tab.label }}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive">
      <AlertTitle>{{ error.statusMessage ?? 'Erreur de chargement' }}</AlertTitle>
      <AlertDescription v-if="errorDetail(error)">{{ errorDetail(error) }}</AlertDescription>
    </Alert>

    <!-- Filtres server-side : chaque ref est reflété dans l'URL (partageable)
         et repasse par GET /api/offres via la query réactive. -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="relative w-full sm:w-80">
        <Icon name="i-lucide-search" class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          v-model="q"
          placeholder="Rechercher un titre ou une entreprise…"
          aria-label="Rechercher un titre ou une entreprise"
          class="pl-9"
        />
      </div>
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
        <ComboboxAnchor class="relative w-full sm:w-64">
          <Icon
            :name="villeStatus === 'pending' ? 'i-lucide-loader-circle' : 'i-lucide-map-pin'"
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            :class="{ 'animate-spin': villeStatus === 'pending' }"
          />
          <ComboboxInputPrimitive
            v-model="villeInputText"
            :display-value="villeDisplayValue"
            placeholder="Ville ou code postal"
            aria-label="Filtrer par ville"
            class="placeholder:text-muted-foreground border-input h-9 w-full min-w-0 rounded-md border bg-transparent py-1 pr-9 pl-9 text-base transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 md:text-sm"
            @input="onVilleInput"
          />
          <button
            v-if="selectedVille"
            type="button"
            aria-label="Effacer la ville"
            class="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            @click="clearVille"
          >
            <Icon name="i-lucide-x" class="size-4" />
          </button>
          <ComboboxTrigger
            v-else
            tabindex="-1"
            aria-label="Afficher les villes"
            class="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground"
          >
            <Icon name="i-lucide-chevron-down" class="size-4" />
          </ComboboxTrigger>
        </ComboboxAnchor>
        <ComboboxList align="start" class="w-(--reka-popper-anchor-width) min-w-56">
          <ComboboxEmpty>Aucun résultat</ComboboxEmpty>
          <ComboboxViewport class="p-1">
            <ComboboxItem v-for="item in villeItems" :key="item.label" :value="item">
              <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
              <span class="text-xs text-[var(--ui-text-muted)]">{{ item.total }}</span>
              <ComboboxItemIndicator class="ml-0">
                <Icon name="i-lucide-check" />
              </ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxViewport>
        </ComboboxList>
      </Combobox>
      <Select v-model="typeContratSelect">
        <SelectTrigger class="w-full sm:w-56" aria-label="Filtrer par type de contrat">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="item in contratItems" :key="item.value" :value="item.value">
            <Icon v-if="item.icon" :name="item.icon" />
            {{ item.label }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Select v-if="!readonly" v-model="statutSelect">
        <SelectTrigger class="w-full sm:w-56" aria-label="Filtrer par statut de candidature">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="item in statutItems" :key="item.value" :value="item.value">
            <Icon v-if="item.icon" :name="item.icon" />
            {{ item.label }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Popover>
        <PopoverTrigger as-child>
          <Button
            variant="outline"
            class="w-full sm:w-auto justify-start"
            aria-label="Filtrer par période de publication"
          >
            <Icon name="i-lucide-calendar" />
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
      <label class="flex items-center gap-2 text-sm text-[var(--ui-text)]">
        <Checkbox v-model="inclureExpirees" />
        Inclure les offres expirées
      </label>
    </div>

    <!-- Tableau server-side (ADR-0004) : les données arrivent déjà filtrées et
         paginées, aucun filtrage client. -->
    <div class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] overflow-hidden">
      <!-- `table-fixed` + largeurs en % (classes `w-[…%]` des en-têtes) : en
           layout auto et cellules en nowrap, une adresse complète pousse
           toutes les colonnes de fin en scroll horizontal. En layout fixe,
           titres et adresses passent à la ligne et les colonnes tiennent dans
           le conteneur ; sous `min-w-[72rem]` (mobile), le scroll horizontal
           du conteneur de table reprend. -->
      <Table class="table-fixed min-w-[72rem]" :aria-busy="status === 'pending'">
        <!-- Chargement : trait animé sous l'en-tête, les lignes restent en place. -->
        <TableHeader
          class="relative"
          :class="{ 'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:animate-pulse after:bg-primary': status === 'pending' }"
        >
          <TableRow class="hover:bg-transparent">
            <TableHead v-for="column in columns" :key="column.key" :class="column.width">
              {{ column.header }}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <!-- Survol : ligne en fond inversé (noir en clair, blanc en sombre),
               comme le lien actif de la nav. Les textes suivent via `group-hover`. -->
          <TableRow
            v-for="offre in offres"
            :key="offre.id"
            class="group cursor-pointer hover:bg-[var(--ui-bg-inverted)]"
            @click="openOffre($event, offre)"
          >
            <TableCell :class="cellClass">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <!-- Lien (et pas seulement la ligne cliquable) : navigation au clavier,
                     ouverture dans un nouvel onglet. -->
                <NuxtLink
                  :to="offrePath(offre.id)"
                  class="font-medium text-[var(--ui-text)] hover:underline underline-offset-4 group-hover:text-[var(--ui-text-inverted)]"
                  @click="rememberListQuery"
                >
                  {{ offre.titre }}
                </NuxtLink>
                <Badge v-if="offre.nouvelle" variant="brand" class="shrink-0">
                  Nouveau
                </Badge>
                <Badge v-if="offre.statut === 'expiree'" class="shrink-0">
                  <Icon name="i-lucide-clock-alert" />
                  Expirée
                </Badge>
              </div>
            </TableCell>

            <TableCell :class="cellClass">
              <span v-if="offre.entreprise" class="block text-sm text-[var(--ui-text)] group-hover:text-[var(--ui-text-inverted)]">
                {{ offre.entreprise }}
              </span>
              <span v-else class="text-sm text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text-inverted)]">—</span>
            </TableCell>

            <TableCell :class="cellClass">
              <span v-if="offre.lieu" class="block text-sm text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text-inverted)]">
                {{ offre.lieu }}
              </span>
              <span v-else class="text-sm text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text-inverted)]">—</span>
            </TableCell>

            <TableCell :class="cellClass">
              <Badge v-if="offre.typeContrat" class="font-normal whitespace-nowrap">
                <Icon :name="OFFRE_CONTRAT_META[offre.typeContrat].icon" />
                {{ OFFRE_CONTRAT_META[offre.typeContrat].label }}
              </Badge>
              <span v-else class="text-sm text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text-inverted)]">—</span>
            </TableCell>

            <TableCell :class="cellClass">
              <span class="text-sm text-[var(--ui-text)] whitespace-nowrap group-hover:text-[var(--ui-text-inverted)]">
                {{ niveauDiplomeLabel(offre.niveauDiplome) ?? '—' }}
              </span>
            </TableCell>

            <TableCell :class="cellClass">
              <span class="text-sm text-[var(--ui-text)] whitespace-nowrap group-hover:text-[var(--ui-text-inverted)]">
                {{ formatDureeMois(offre.dureeMois) ?? '—' }}
              </span>
            </TableCell>

            <TableCell :class="cellClass">
              <span class="text-sm text-[var(--ui-text-muted)] whitespace-nowrap group-hover:text-[var(--ui-text-inverted)]">
                {{ formatDate(offre.datePublication ?? offre.firstSeen) }}
              </span>
            </TableCell>

            <TableCell v-if="!readonly" :class="cellClass">
              <Tooltip v-if="offre.monStatut">
                <TooltipTrigger as-child>
                  <Badge :variant="CANDIDATURE_STATUT_VARIANT[offre.monStatut]" class="whitespace-nowrap">
                    <Icon :name="CANDIDATURE_STATUT_META[offre.monStatut].icon" />
                    {{ CANDIDATURE_STATUT_META[offre.monStatut].badge }}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>{{ CANDIDATURE_STATUT_META[offre.monStatut].label }}</TooltipContent>
              </Tooltip>
              <span v-else class="text-sm text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text-inverted)]">—</span>
            </TableCell>

            <TableCell :class="cellClass">
              <!-- La candidature se fait chez la source (CGU LBA) : lien sortant. -->
              <Button
                size="sm"
                :to="offre.url"
                target="_blank"
                rel="noopener noreferrer nofollow"
                :aria-label="`Voir l'offre ${offre.titre} sur le site source`"
                class="whitespace-nowrap bg-black text-white hover:bg-neutral-800 active:bg-neutral-800 dark:bg-black dark:text-white dark:hover:bg-neutral-800 dark:active:bg-neutral-800 group-hover:bg-[var(--ui-bg)] group-hover:text-[var(--ui-text)] dark:group-hover:bg-[var(--ui-bg)] dark:group-hover:text-[var(--ui-text)]"
              >
                Voir l'offre
                <Icon name="i-lucide-external-link" />
              </Button>
            </TableCell>

            <TableCell v-if="!readonly" :class="cellClass">
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="group-hover:text-[var(--ui-text-inverted)] group-hover:hover:bg-white/15 group-hover:hover:text-[var(--ui-text-inverted)]"
                    :loading="statutPending === offre.id"
                    :aria-label="`Actions sur l'offre ${offre.titre}`"
                  >
                    <Icon name="i-lucide-ellipsis" />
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
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
          <TableEmpty v-if="!offres.length" :colspan="columns.length" class="text-[var(--ui-text-muted)]">
            {{ emptyLabel }}
          </TableEmpty>
        </TableBody>
      </Table>
    </div>

    <div v-if="total > limit" class="flex justify-center">
      <Pagination
        v-slot="{ page: currentPage }"
        v-model:page="page"
        :total="total"
        :items-per-page="limit"
      >
        <PaginationContent v-slot="{ items }">
          <PaginationFirst size="icon" aria-label="Première page">
            <Icon name="i-lucide-chevrons-left" />
          </PaginationFirst>
          <PaginationPrevious size="icon" aria-label="Page précédente">
            <Icon name="i-lucide-chevron-left" />
          </PaginationPrevious>
          <template v-for="(item, index) in items" :key="index">
            <PaginationItem
              v-if="item.type === 'page'"
              :value="item.value"
              :is-active="item.value === currentPage"
            >
              {{ item.value }}
            </PaginationItem>
            <PaginationEllipsis v-else :index="index">
              <Icon name="i-lucide-ellipsis" class="size-4" />
            </PaginationEllipsis>
          </template>
          <PaginationNext size="icon" aria-label="Page suivante">
            <Icon name="i-lucide-chevron-right" />
          </PaginationNext>
          <PaginationLast size="icon" aria-label="Dernière page">
            <Icon name="i-lucide-chevrons-right" />
          </PaginationLast>
        </PaginationContent>
      </Pagination>
    </div>

    <!-- Attribution LBA : encart permanent exigé par les CGU (ADR-0004 § CGU). -->
    <div class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-4 flex items-start gap-3">
      <Icon name="i-lucide-info" class="size-4 shrink-0 mt-0.5 text-[var(--ui-text-muted)]" aria-hidden="true" />
      <p class="text-xs text-[var(--ui-text-muted)]">
        Offres fournies par
        <a
          href="https://labonnealternance.apprentissage.beta.gouv.fr"
          target="_blank"
          rel="noopener noreferrer"
          class="underline underline-offset-4 hover:text-[var(--ui-text)]"
        >La bonne alternance</a>
        (API Apprentissage — Mission interministérielle pour l'apprentissage),
        mises à jour quotidiennement. Dernière synchronisation : {{ lastSyncLabel }}.
      </p>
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
  if (!dateDebut.value || !dateFin.value) return 'Période'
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
    default: () => ({ items: [], total: 0, page: 1, limit: OFFRE_PAGE_SIZE, lastSync: null })
  }
)

const offres = computed(() => data.value.items)
const total = computed(() => data.value.total)
const limit = computed(() => data.value.limit)

// ─── Onglets « Toutes / Mes candidatures » (= filtre statut=candidate) ───────
const viewTabs: Array<{ label: string, value: string }> = [
  { label: 'Toutes', value: 'toutes' },
  { label: 'Mes candidatures', value: 'candidatures' }
]

const activeTab = computed({
  get: () => (statut.value === 'candidate' ? 'candidatures' : 'toutes'),
  set: (value: string | number) => {
    statut.value = value === 'candidatures' ? 'candidate' : ''
  }
})

// ─── Selects (miroirs d'enums de shared/utils, jamais @prisma/client) ────────
// Reka UI interdit la valeur `''` sur un item de select : les items « Tous »
// portent la sentinelle `TOUS`, traduite en `''` (« pas de filtre ») dans les
// refs de filtres via les computed d'adaptation ci-dessous.
const TOUS = 'tous'

interface FiltreItem {
  label: string
  value: string
  icon?: string
}

const contratItems: FiltreItem[] = [
  { label: 'Tous les contrats', value: TOUS },
  ...Object.entries(OFFRE_CONTRAT_META).map(([value, meta]) => ({
    label: meta.label,
    value,
    icon: meta.icon
  }))
]

const statutItems: FiltreItem[] = [
  { label: 'Tous les statuts', value: TOUS },
  ...Object.entries(CANDIDATURE_STATUT_META).map(([value, meta]) => ({
    label: meta.label,
    value,
    icon: meta.icon
  }))
]

const typeContratSelect = computed({
  get: () => typeContrat.value || TOUS,
  set: (value: string) => {
    typeContrat.value = value === TOUS ? '' : (value as OffreContratType)
  }
})

const statutSelect = computed({
  get: () => statut.value || TOUS,
  set: (value: string) => {
    statut.value = value === TOUS ? '' : (value as CandidatureStatut)
  }
})

// ─── Tableau ─────────────────────────────────────────────────────────────────
// En-têtes et largeurs en % (layout `table-fixed`, voir le commentaire du
// tableau) ; les cellules sont écrites dans le gabarit, dans le même ordre. En
// lecture seule, les colonnes Statut et Actions disparaissent : leurs largeurs
// sont redistribuées pour garder un total de 100 %.
interface OffreColumn {
  key: string
  header: string
  width: string
}

const columns = computed<OffreColumn[]>(() => props.readonly
  ? [
      { key: 'titre', header: 'Titre', width: 'w-[26%]' },
      { key: 'entreprise', header: 'Entreprise', width: 'w-[14%]' },
      { key: 'lieu', header: 'Lieu', width: 'w-[15%]' },
      { key: 'typeContrat', header: 'Contrat', width: 'w-[14%]' },
      { key: 'niveau', header: 'Niveau', width: 'w-[8%]' },
      { key: 'duree', header: 'Durée', width: 'w-[7%]' },
      { key: 'publieeLe', header: 'Publiée le', width: 'w-[8%]' },
      { key: 'lien', header: 'Lien', width: 'w-[8%]' }
    ]
  : [
      { key: 'titre', header: 'Titre', width: 'w-[21%]' },
      { key: 'entreprise', header: 'Entreprise', width: 'w-[11%]' },
      { key: 'lieu', header: 'Lieu', width: 'w-[11%]' },
      { key: 'typeContrat', header: 'Contrat', width: 'w-[13%]' },
      { key: 'niveau', header: 'Niveau', width: 'w-[7%]' },
      { key: 'duree', header: 'Durée', width: 'w-[6%]' },
      { key: 'publieeLe', header: 'Publiée le', width: 'w-[8%]' },
      { key: 'monStatut', header: 'Statut', width: 'w-[11%]' },
      // En-têtes « Lien » et « Actions » volontairement non vides : chaque
      // colonne garde un intitulé lisible par un lecteur d'écran.
      { key: 'lien', header: 'Lien', width: 'w-[8%]' },
      { key: 'actions', header: 'Actions', width: 'w-[4%]' }
    ])

// Cellules : le texte passe à la ligne (titres, adresses), contrairement au
// `nowrap` par défaut de `TableCell`.
const cellClass = 'px-3 py-4 whitespace-normal'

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

const emptyLabel = computed(() =>
  hasActiveFilters.value
    ? 'Aucune offre ne correspond à vos filtres.'
    : 'Aucune offre disponible pour le moment.'
)

// Fuseau explicite : le serveur (conteneur en UTC) et le navigateur doivent
// produire le même texte, sinon écart d'hydratation et heure fausse au SSR.
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Paris'
})

const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Paris'
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

const lastSyncLabel = computed(() =>
  data.value.lastSync
    ? dateTimeFormatter.format(new Date(data.value.lastSync))
    : 'en attente de la première synchronisation'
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
  rejetee: 'Offre rejetée'
}

const statutPending = ref<string | null>(null)

const STATUT_ACTIONS: Array<{ statut: CandidatureStatut, label: string, icon: string, destructive?: boolean }> = [
  { statut: 'vue', label: 'Marquer vue', icon: 'i-lucide-eye' },
  { statut: 'candidate', label: 'J\'ai candidaté', icon: 'i-lucide-send' },
  { statut: 'rejetee', label: 'Rejeter', icon: 'i-lucide-x', destructive: true }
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
