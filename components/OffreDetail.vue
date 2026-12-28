<template>
  <div>
    <PageHeader :title="offre?.titre ?? 'Offre'" :parent="{ label: 'Offres', to: listLocation }">
      <template v-if="offre" #title>
        <div class="app-x bg-muted pt-10 pb-7 text-center md:pt-16">
          <div class="flex flex-wrap justify-center gap-2">
            <Badge v-if="offre.monStatut" :variant="STATUT_VARIANT[offre.monStatut]">
              {{ CANDIDATURE_STATUT_META[offre.monStatut].label }}
            </Badge>
            <Badge v-if="offre.statut === 'expiree'" variant="warning">Expirée</Badge>
            <Badge v-if="offre.typeContrat">{{ OFFRE_CONTRAT_META[offre.typeContrat].label }}</Badge>
            <Badge v-if="niveau">{{ niveau }}</Badge>
            <Badge v-if="duree">{{ duree }}</Badge>
            <Badge v-if="teletravail">{{ teletravail }}</Badge>
          </div>
          <h1 class="mx-auto mt-5 max-w-[900px] text-[clamp(34px,4.4vw,56px)] leading-[1.04] font-medium text-balance break-words">
            {{ offre.titre }}
          </h1>
          <p class="mt-4 text-[17px] text-pretty text-muted">
            {{ [offre.entreprise ?? 'Entreprise non précisée', offre.lieu].filter(Boolean).join(', ') }}.
            Publiée le {{ formatDate(offre.datePublication ?? offre.firstSeen) }}.
          </p>
          <div class="app-actions mt-10 flex flex-wrap justify-center gap-2.5 md:justify-end">
            <Button variant="outline" :to="listLocation" class="md:mr-auto">
              <Icon name="i-pixel-arrow-left-solid" />
              Retour aux offres
            </Button>
            <DropdownMenu v-if="!readonly">
              <DropdownMenuTrigger as-child>
                <Button variant="outline" :loading="statutPending">
                  <Icon name="i-pixel-check-list-solid" />
                  Mon suivi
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
              {{ readonly ? "Voir l'offre d'origine" : 'Postuler' }}
              <i class="px-ic px-ic--next ml-1.5 text-xs" aria-hidden="true" />
              <span class="sr-only">(nouvel onglet)</span>
            </Button>
          </div>
        </div>
      </template>
    </PageHeader>

    <PageLoader v-if="status === 'pending' && !offre" />
    <Alert v-else-if="error || !offre" variant="destructive" class="app-alert">
      <Icon name="i-pixel-exclamation-triangle-solid" />
      <AlertTitle>Offre introuvable</AlertTitle>
      <AlertDescription>Cette offre n'existe pas ou n'est plus disponible.</AlertDescription>
    </Alert>

    <div v-else class="app-x grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14 lg:py-12 2xl:grid-cols-[minmax(0,1fr)_340px]">
      <article class="mx-auto w-full max-w-[680px] space-y-11">
        <section>
          <h2 :class="sectionTitle">Le poste</h2>
          <!-- HTML de la source assaini côté serveur (liste blanche de balises
               sans attribut, shared/utils/rich-text.ts) : v-html sans risque. -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-if="offre.detail.offre.descriptionHtml" class="rich-text" v-html="offre.detail.offre.descriptionHtml" />
          <p v-else class="text-base text-muted">
            L'annonce ne comporte pas de description. Consultez-la sur le site de l'offre.
          </p>
        </section>

        <section v-for="groupe in competences" :key="groupe.label">
          <h2 :class="sectionTitle">{{ groupe.label }}</h2>
          <ul v-if="groupe.items.length" class="space-y-2.5">
            <li v-for="item in groupe.items" :key="item" class="flex items-baseline gap-3.5 text-[17px]">
              <span class="relative -top-0.5 size-1.5 shrink-0 bg-foreground" aria-hidden="true" />
              {{ item }}
            </li>
          </ul>
          <p v-else class="text-base text-muted">Non précisé</p>
        </section>

        <section>
          <h2 :class="sectionTitle">L'entreprise</h2>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-if="offre.detail.entreprise.descriptionHtml" class="rich-text mb-6" v-html="offre.detail.entreprise.descriptionHtml" />
          <OffreDetailRows :rows="entrepriseRows" />
        </section>
      </article>

      <aside class="self-start border">
        <div class="on-paper relative grid h-[150px] place-items-center overflow-hidden border-b" aria-hidden="true">
          <PixelMosaic :seed="7" :cols="30" :rows="17" />
          <PixelIcon name="briefcase" :size="72" class="relative" />
        </div>
        <section v-for="bloc in aside" :key="bloc.title" class="border-b px-6 py-6 last:border-b-0">
          <h2 class="text-xl font-medium">{{ bloc.title }}</h2>
          <OffreDetailRows :rows="bloc.rows" class="mt-4" stacked />
        </section>
      </aside>
    </div>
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

const sectionTitle = 'mb-3.5 text-[28px] leading-[1.12] font-medium'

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
      rows: [
        { label: 'Type de contrat', value: d.contrat.types.join(', ') || (o.typeContrat ? OFFRE_CONTRAT_META[o.typeContrat].label : null) },
        { label: 'Niveau de diplôme visé', value: niveauComplet.length ? [...new Set(niveauComplet)].join(', ') : null },
        { label: 'Durée', value: duree.value ? `${duree.value}${o.dureeMois && o.dureeMois % 12 === 0 ? ` (${o.dureeMois} mois)` : ''}` : null },
        { label: 'Début', value: formatJour(d.contrat.debut) },
        { label: 'Mode de travail', value: teletravail.value },
        { label: 'Postes à pourvoir', value: d.offre.nombrePostes !== null ? String(d.offre.nombrePostes) : null },
        { label: "Conditions d'accès", value: d.offre.conditionsAcces.join(', ') || null }
      ]
    },
    {
      title: 'Localisation',
      rows: [
        { label: 'Adresse', value: d.localisation.adresse ?? o.lieu },
        { label: 'Carte', value: carte ? 'Voir sur OpenStreetMap' : null, href: carte }
      ]
    },
    {
      title: 'Candidature',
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
  ] satisfies Array<{ title: string; rows: OffreDetailRow[] }>
})

// ─── Suivi de candidature (apprenant) ────────────────────────────────────────
const STATUT_VARIANT: Record<CandidatureStatut, BadgeVariants['variant']> = {
  vue: 'secondary',
  candidate: 'success',
  rejetee: 'destructive'
}

const statutPending = ref(false)

const STATUT_ACTIONS: Array<{ statut: CandidatureStatut, label: string, icon: string, destructive?: boolean }> = [
  { statut: 'vue', label: 'Marquer vue', icon: 'i-pixel-eye-solid' },
  { statut: 'candidate', label: "J'ai candidaté", icon: 'i-pixel-plane-solid' },
  { statut: 'rejetee', label: 'Sans suite', icon: 'i-pixel-times-solid', destructive: true }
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
  font-size: 1.0625rem;
  line-height: 1.65;
  overflow-wrap: break-word;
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
  list-style: square;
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
