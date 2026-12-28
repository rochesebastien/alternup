<script setup lang="ts">
import {
  canSignDocument,
  isFullySigned,
  signatoryRoleLabel,
  signatureIneligibleReason,
  signatureStatusText,
  type SignatureBlock,
  type SignatureParty
} from '~/shared/utils/signatures'

const props = withDefaults(
  defineProps<{
    block: SignatureBlock
    /** Utilisateur courant : détermine l'affichage du bouton « Signer ». */
    currentUserId?: string | null
    /** Requête de signature en cours. */
    pending?: boolean
    /** Message d'erreur de la dernière tentative. */
    errorMessage?: string | null
    /** Rendu purement documentaire (livret imprimé) : aucun bouton. */
    readonly?: boolean
  }>(),
  {
    currentUserId: null,
    pending: false,
    errorMessage: null,
    readonly: false
  }
)

const emit = defineEmits<{ sign: [] }>()

const canSign = computed<boolean>(
  () => !props.readonly && canSignDocument(props.block, props.currentUserId)
)

const complete = computed<boolean>(() => isFullySigned(props.block.parties))

const confirmOpen = ref<boolean>(false)

function partyLabel(party: SignatureParty): string {
  return `${signatoryRoleLabel(party.role)}, ${party.name}`
}

function onConfirm(): void {
  confirmOpen.value = false
  emit('sign')
}
</script>

<template>
  <section class="border-b print-avoid-break">
    <header class="app-x flex flex-wrap items-center justify-between gap-4 py-6">
      <div>
        <h2 class="text-[22px] leading-[1.15] font-medium">Signatures</h2>
        <p class="mt-1 text-[15px] text-muted">Signature électronique horodatée des deux parties.</p>
      </div>
      <Badge v-if="complete" variant="success">
        <Icon name="i-pixel-badge-check-solid" />
        Document signé
      </Badge>
    </header>

    <ul>
      <li v-for="party in block.parties" :key="party.userId" class="app-row">
        <span class="app-tile" aria-hidden="true">
          <Icon
            :name="party.signedAt ? 'i-pixel-check-solid' : 'i-pixel-clock-solid'"
            class="size-[18px]"
            :class="party.signedAt ? 'text-[var(--ui-success)]' : 'text-muted'"
          />
        </span>
        <div class="min-w-0">
          <p class="text-base font-medium">{{ partyLabel(party) }}</p>
          <p class="text-[15px] text-muted">{{ signatureStatusText(party) }}</p>
        </div>
      </li>
    </ul>

    <p
      v-if="!block.eligible && !readonly"
      class="app-x border-t py-4 text-[15px] text-muted"
    >
      {{ signatureIneligibleReason(block.documentType) }}
    </p>

    <Alert v-if="errorMessage" variant="destructive" class="app-alert print:hidden">
      <AlertTitle class="line-clamp-none">{{ errorMessage }}</AlertTitle>
    </Alert>

    <div v-if="canSign" class="app-x border-t bg-muted py-5 print:hidden">
      <Button size="xl" class="px-4 text-[15px]" :loading="pending" @click="confirmOpen = true">
        <Icon name="i-pixel-edit-solid" />
        Signer
      </Button>
    </div>

    <Dialog v-model:open="confirmOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Confirmer la signature</DialogTitle>
        </DialogHeader>

        <p class="text-base">
          En signant, vous attestez avoir pris connaissance de ce document et
          en approuver le contenu. Votre nom et la date sont enregistrés de
          manière définitive : une signature ne peut pas être retirée.
        </p>

        <DialogFooter class="pt-2">
          <Button variant="ghost" @click="confirmOpen = false">
            Annuler
          </Button>
          <Button :loading="pending" @click="onConfirm">
            <Icon name="i-pixel-edit-solid" />
            Je signe
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>
