<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader>
      <template #band>
        <Breadcrumb class="min-w-0">
          <BreadcrumbList class="flex-nowrap">
            <!-- Jamais tronqué : c'est le titre de l'offre qui cède la place sur mobile. -->
            <BreadcrumbItem class="shrink-0">
              <BreadcrumbLink as-child>
                <NuxtLink :to="listLocation" class="inline-flex items-center gap-1.5">
                  <Icon name="i-lucide-briefcase" class="size-4" />
                  Offres
                </NuxtLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <!-- Élément courant en couleur de texte (`BreadcrumbPage`), jamais en
                 jaune de marque : illisible sur fond clair. -->
            <BreadcrumbItem class="min-w-0">
              <BreadcrumbPage class="truncate">{{ offre?.titre ?? 'Offre' }}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </template>
    </PageHeader>

    <div v-if="status === 'pending' && !offre" class="flex justify-center py-16">
      <Icon name="i-lucide-loader-2" class="size-6 animate-spin text-[var(--ui-text-dimmed)]" />
    </div>

    <Alert v-else-if="error || !offre" variant="destructive">
      <Icon name="i-lucide-triangle-alert" />
      <AlertTitle>Offre introuvable</AlertTitle>
      <AlertDescription>Cette offre n'existe pas ou n'est plus disponible.</AlertDescription>
    </Alert>

    <template v-else>
      <!-- En-tête : titre, entreprise, badges clés, actions -->
      <header class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0 space-y-3">
          <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text)]">
            {{ offre.titre }}
          </h1>
          <p class="text-base text-[var(--ui-text-muted)]">
            {{ [offre.entreprise, offre.lieu].filter(Boolean).join(' · ') || 'Entreprise non précisée' }}
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <Badge v-if="offre.typeContrat">
              <Icon :name="OFFRE_CONTRAT_META[offre.typeContrat].icon" />
              {{ OFFRE_CONTRAT_META[offre.typeContrat].label }}
            </Badge>
            <Badge v-if="niveau">
              <Icon name="i-lucide-graduation-cap" />
              {{ niveau }}
            </Badge>
            <Badge v-if="duree">
              <Icon name="i-lucide-hourglass" />
              {{ duree }}
            </Badge>
            <Badge v-if="teletravail">
              <Icon name="i-lucide-house" />
              {{ teletravail }}
            </Badge>
            <Badge v-if="offre.statut === 'expiree'">
              <Icon name="i-lucide-clock-alert" />
              Expirée
            </Badge>
            <Tooltip v-if="offre.monStatut">
              <TooltipTrigger as-child>
                <Badge :variant="STATUT_VARIANT[offre.monStatut]">
                  <Icon :name="CANDIDATURE_STATUT_META[offre.monStatut].icon" />
                  {{ CANDIDATURE_STATUT_META[offre.monStatut].badge }}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{{ CANDIDATURE_STATUT_META[offre.monStatut].label }}</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <DropdownMenu v-if="!readonly">
            <DropdownMenuTrigger as-child>
              <Button variant="outline" :loading="statutPending">
                <Icon name="i-lucide-list-checks" />
                Mon suivi
                <Icon name="i-lucide-chevron-down" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                v-for="item in STATUT_ACTIONS"
                :key="item.statut"
                :variant="item.destructive ? 'destructive' : 'default'"
                @select="setStatut(item.statut)"
              >
                <Icon :name="item.icon" />
                {{ item.label }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <!-- La candidature se fait chez la source (CGU LBA) : lien sortant. -->
          <Button :to="offre.url" target="_blank" rel="noopener noreferrer nofollow">
            Postuler sur le site de l'offre
            <Icon name="i-lucide-external-link" />
          </Button>
        </div>
      </header>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Colonne principale : texte posé sur la page, sans cartes. -->
        <div class="space-y-10 lg:col-span-2 lg:pr-4">
          <section>
            <h2 :class="sectionTitle">Description du poste</h2>
            <!-- HTML de la source assaini côté serveur (liste blanche de balises
                 sans attribut, shared/utils/rich-text.ts) : v-html sans risque. -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div v-if="offre.detail.offre.descriptionHtml" class="rich-text" v-html="offre.detail.offre.descriptionHtml" />
            <p v-else class="text-sm text-[var(--ui-text-dimmed)]">
              L'annonce ne comporte pas de description. Consultez-la sur le site de l'offre.
            </p>
          </section>

          <section>
            <h2 :class="sectionTitle">Compétences</h2>
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div v-for="groupe in competences" :key="groupe.label">
                <h3 class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">{{ groupe.label }}</h3>
                <div v-if="groupe.items.length" class="mt-2 flex flex-wrap gap-1.5">
                  <Badge v-for="item in groupe.items" :key="item" variant="outline" class="font-normal">
                    {{ item }}
                  </Badge>
                </div>
                <p v-else class="mt-2 text-sm text-[var(--ui-text-dimmed)]">Non précisé</p>
              </div>
            </div>
          </section>

          <section>
            <h2 :class="sectionTitle">L'entreprise</h2>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div v-if="offre.detail.entreprise.descriptionHtml" class="rich-text mb-6" v-html="offre.detail.entreprise.descriptionHtml" />
            <OffreDetailRows :rows="entrepriseRows" />
          </section>
        </div>

        <!-- Colonne latérale : contrat, lieu, candidature, publication -->
        <aside class="space-y-6">
          <section v-for="bloc in aside" :key="bloc.title" :class="card">
            <h2 :class="cardTitle">
              <Icon :name="bloc.icon" class="size-4 text-[var(--ui-text-muted)]" />
              {{ bloc.title }}
            </h2>
            <OffreDetailRows :rows="bloc.rows" class="mt-4" stacked />
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { BadgeVariants } from '~/components/ui/badge'
import type { CandidatureStatut } from '~/shared/utils/enums'
import {
  CANDIDATURE_STATUT_META,
  OFFRE_CONTRAT_META,
  formatDureeMois,
  niveauDiplomeLabel
} from '~/shared/utils/offres'
import {
  TELETRAVAIL_LABELS,
  partenaireLabel,
  tailleEntrepriseLabel,
  type OffreDetailResponse,
  type OffreDetailRow
} from '~/shared/utils/offre-detail'
import { spacePrefixOf } from '~/shared/utils/auth-redirect'

/** `readonly` : espace tuteur, consultation sans suivi de candidature. */
const props = defineProps<{ readonly?: boolean }>()

const route = useRoute()
const id = computed(() => String(route.params.id))

const { data: offre, status, error, refresh } = await useFetch<OffreDetailResponse>(
  () => `/api/offres/${id.value}`
)

useHead(() => ({ title: offre.value ? `${offre.value.titre} - Alternup` : 'Offre - Alternup' }))

const card = 'rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5'
const cardTitle = 'flex items-center gap-2 text-sm font-semibold text-[var(--ui-text)]'
const sectionTitle = 'mb-3 text-lg font-semibold tracking-tight text-[var(--ui-text)]'

// ─── Fil d'Ariane : retour au tableau tel qu'on l'a quitté ────────────────────
const listQuery = useOffresListQuery()
const listLocation = computed(() => ({
  path: `${spacePrefixOf(route.path) ?? '/alternant'}/offres`,
  query: listQuery.value
}))

// ─── Mise en forme ────────────────────────────────────────────────────────────
// Fuseau explicite : le rendu serveur (conteneur en UTC) et le navigateur
// doivent produire le même texte, sinon écart d'hydratation.
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Paris'
})

function formatDate(iso: string | null): string | null {
  return iso ? dateFormatter.format(new Date(iso)) : null
}

/** Date calendaire `YYYY-MM-DD` (début de contrat) : pas de fuseau à appliquer. */
function formatJour(jour: string | null): string | null {
  if (!jour) return null
  const [y, m, d] = jour.split('-').map(Number)
  if (!y || !m || !d) return jour
  return dateFormatter.format(new Date(Date.UTC(y, m - 1, d, 12)))
}

const niveau = computed(() => niveauDiplomeLabel(offre.value?.niveauDiplome))
const duree = computed(() => formatDureeMois(offre.value?.dureeMois ?? offre.value?.detail.contrat.dureeMois))
const teletravail = computed(() => {
  const mode = offre.value?.detail.contrat.teletravail
  return mode ? TELETRAVAIL_LABELS[mode] ?? mode : null
})

const competences = computed(() => [
  { label: 'Compétences attendues', items: offre.value?.detail.offre.competencesAttendues ?? [] },
  { label: 'Compétences à acquérir', items: offre.value?.detail.offre.competencesAcquises ?? [] }
])

const entrepriseRows = computed<OffreDetailRow[]>(() => {
  const e = offre.value?.detail.entreprise
  if (!e) return []
  return [
    { label: 'Nom', value: e.nom ?? offre.value?.entreprise ?? null },
    { label: 'Raison sociale', value: e.raisonSociale },
    { label: 'Marque', value: e.marque },
    { label: 'Taille', value: tailleEntrepriseLabel(e.taille) },
    { label: 'Secteur (NAF)', value: e.naf.libelle ? `${e.naf.libelle}${e.naf.code ? ` (${e.naf.code})` : ''}` : e.naf.code },
    { label: 'SIRET', value: e.siret, mono: true },
    { label: 'OPCO', value: e.opco },
    { label: 'Convention collective (IDCC)', value: e.idcc, mono: true },
    { label: 'Site web', value: e.siteWeb, href: e.siteWeb }
  ]
})

const aside = computed(() => {
  const o = offre.value
  if (!o) return []
  const d = o.detail
  const { latitude, longitude } = d.localisation
  const carte = latitude !== null && longitude !== null
    ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`
    : null
  const niveauComplet = [niveau.value, d.offre.niveau.libelle].filter(Boolean)
  return [
    {
      title: 'Le contrat',
      icon: 'i-lucide-file-signature',
      rows: [
        { label: 'Type de contrat', value: d.contrat.types.join(', ') || (o.typeContrat ? OFFRE_CONTRAT_META[o.typeContrat].label : null) },
        { label: 'Niveau de diplôme visé', value: niveauComplet.length ? [...new Set(niveauComplet)].join(' · ') : null },
        { label: 'Durée', value: duree.value ? `${duree.value}${o.dureeMois && o.dureeMois % 12 === 0 ? ` (${o.dureeMois} mois)` : ''}` : null },
        { label: 'Début', value: formatJour(d.contrat.debut) },
        { label: 'Mode de travail', value: teletravail.value },
        { label: 'Postes à pourvoir', value: d.offre.nombrePostes !== null ? String(d.offre.nombrePostes) : null },
        { label: "Conditions d'accès", value: d.offre.conditionsAcces.join(', ') || null }
      ]
    },
    {
      title: 'Localisation',
      icon: 'i-lucide-map-pin',
      rows: [
        { label: 'Adresse', value: d.localisation.adresse ?? o.lieu },
        { label: 'Carte', value: carte ? 'Voir sur OpenStreetMap' : null, href: carte }
      ]
    },
    {
      title: 'Candidature',
      icon: 'i-lucide-send',
      rows: [
        { label: "Lien de l'offre", value: 'Ouvrir le site de l\'offre', href: o.url },
        { label: 'Téléphone', value: d.candidature.telephone, href: d.candidature.telephone ? `tel:${d.candidature.telephone.replace(/\s+/g, '')}` : null },
        {
          label: 'Offre gérée par un CFA',
          value: d.source.delegue === null ? null : d.source.delegue ? 'Oui, pour le compte de l\'entreprise' : 'Non, directement par l\'entreprise'
        }
      ]
    },
    {
      title: 'Publication',
      icon: 'i-lucide-calendar',
      rows: [
        { label: 'Publiée le', value: formatDate(o.datePublication) },
        { label: 'Expire le', value: formatDate(o.dateExpiration) },
        { label: 'Repérée par Alternup le', value: formatDate(o.firstSeen) },
        { label: 'Dernière vérification', value: formatDate(o.lastSeen) },
        { label: 'Statut chez la source', value: o.statut === 'expiree' ? 'Expirée' : d.offre.statutSource === 'Active' ? 'Active' : d.offre.statutSource },
        { label: 'Codes métier (ROME)', value: o.romeCodes.join(', ') || null, mono: true },
        { label: 'Diffusée par', value: partenaireLabel(d.source.partenaire) },
        { label: 'Référence', value: d.source.idPartenaire ?? d.source.identifiant, mono: true }
      ]
    }
  ] satisfies Array<{ title: string; icon: string; rows: OffreDetailRow[] }>
})

// ─── Suivi de candidature (apprenant) ────────────────────────────────────────
const STATUT_VARIANT: Record<CandidatureStatut, BadgeVariants['variant']> = {
  vue: 'secondary',
  candidate: 'success',
  rejetee: 'destructive'
}

const statutPending = ref(false)

const STATUT_ACTIONS: Array<{ statut: CandidatureStatut, label: string, icon: string, destructive?: boolean }> = [
  { statut: 'vue', label: 'Marquer vue', icon: 'i-lucide-eye' },
  { statut: 'candidate', label: "J'ai candidaté", icon: 'i-lucide-send' },
  { statut: 'rejetee', label: 'Rejeter', icon: 'i-lucide-x', destructive: true }
]

async function setStatut(statut: CandidatureStatut) {
  if (props.readonly || !offre.value) return
  statutPending.value = true
  try {
    await $fetch(`/api/offres/${offre.value.id}/statut`, { method: 'POST', body: { statut } })
    await refresh()
    toast.success(CANDIDATURE_STATUT_META[statut].label, { description: offre.value?.titre })
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    toast.error(e.data?.statusMessage ?? 'Impossible de mettre à jour le statut.')
  } finally {
    statutPending.value = false
  }
}
</script>

<style scoped>
/* Mise en forme du HTML des annonces (pas de plugin typography) : paragraphes
   aérés, listes à puces, gras lisible, intertitres discrets. */
.rich-text {
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--ui-text-toned);
}
.rich-text :deep(p) {
  margin: 0 0 0.75rem;
}
.rich-text :deep(p:last-child),
.rich-text :deep(li > p) {
  margin-bottom: 0;
}
.rich-text :deep(strong) {
  font-weight: 600;
  color: var(--ui-text);
}
.rich-text :deep(ul),
.rich-text :deep(ol) {
  margin: 0 0 0.75rem;
  padding-left: 1.25rem;
}
.rich-text :deep(ul) {
  list-style: disc;
}
.rich-text :deep(ol) {
  list-style: decimal;
}
.rich-text :deep(li) {
  margin: 0.25rem 0;
}
.rich-text :deep(h3),
.rich-text :deep(h4) {
  margin: 1.25rem 0 0.5rem;
  font-weight: 600;
  color: var(--ui-text);
}
.rich-text :deep(blockquote) {
  margin: 0 0 0.75rem;
  padding-left: 0.75rem;
  border-left: 2px solid var(--ui-border-accented);
}
</style>
