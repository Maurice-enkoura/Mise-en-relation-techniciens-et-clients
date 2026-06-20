<template>
  <DashboardLayout pageTitle="Demandes disponibles" :menuItems="menuItems">
    <div class="flex justify-between items-center mb-6">
      <div>
        <p class="text-gray-500">Consultez les demandes dans votre spécialité</p>
      </div>
      <button @click="refreshData" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-all">
        <i class="fas fa-sync-alt mr-2"></i>
        Actualiser
      </button>
    </div>

    <!-- Filtres -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button @click="filtre = 'toutes'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'toutes' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-list mr-1"></i>
        Toutes
      </button>
      <button @click="filtre = 'panne'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'panne' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-wrench mr-1"></i>
        Pannes
      </button>
      <button @click="filtre = 'besoin'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'besoin' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-tools mr-1"></i>
        Besoins
      </button>
    </div>

    <!-- Liste des demandes -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-clipboard-list mr-2"></i>
          {{ demandesFiltrees.length }} demande(s)
        </span>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="demandesFiltrees.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500">Aucune demande disponible</p>
        <p class="text-sm text-gray-400">Vérifiez votre spécialité et votre rayon</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="d in demandesFiltrees" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div class="flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-red-100 text-red-700': d.type === 'panne',
                  'bg-blue-100 text-blue-700': d.type === 'besoin'
                }">
                  <i v-if="d.type === 'panne'" class="fas fa-wrench mr-1"></i>
                  <i v-else class="fas fa-tools mr-1"></i>
                  {{ d.type === 'panne' ? 'Panne' : 'Besoin' }}
                </span>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                  <i class="fas fa-tag mr-1"></i>
                  {{ d.categorie_nom || 'Non catégorisé' }}
                </span>
                <!-- ✅ Distance supprimée -->
                <!-- ✅ Badge "Déjà envoyé" -->
                <span v-if="d.deja_envoye" class="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-500 text-white">
                  <i class="fas fa-check mr-1"></i> Déjà envoyé
                </span>
              </div>
              <p class="font-medium text-gray-800">{{ d.titre }}</p>
              <p class="text-sm text-gray-600 line-clamp-1">{{ d.description }}</p>
              <p class="text-xs text-gray-400 mt-1">
                <i class="far fa-calendar-alt mr-1"></i>
                {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                <span class="mx-2">•</span>
                <i class="fas fa-user mr-1"></i>
                Client: {{ d.client_nom || 'Anonyme' }}
                <span class="mx-2">•</span>
                {{ d.nb_devis_recus || 0 }}/5 devis
              </p>
            </div>
            <!-- ✅ Bouton désactivé si déjà envoyé -->
            <button 
              v-if="!d.deja_envoye" 
              @click="ouvrirModalDevis(d)" 
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-all"
            >
              <i class="fas fa-paper-plane mr-1"></i> Envoyer un devis
            </button>
            <span v-else class="text-gray-400 text-sm"> Devis déjà envoyé</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== MODAL ENVOI DE DEVIS ========== -->
    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 class="text-xl font-bold text-gray-800">
            <i class="fas fa-file-invoice text-blue-600 mr-2"></i>
            Envoyer un devis
          </h3>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600 text-xl">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="p-6">
          <!-- Info demande -->
          <div class="bg-blue-50 rounded-xl p-4 mb-4">
            <p class="text-sm text-gray-500">Demande</p>
            <p class="font-semibold text-gray-800">{{ selectedDemande?.titre }}</p>
            <p class="text-sm text-gray-600">{{ selectedDemande?.description }}</p>
          </div>

          <form @submit.prevent="submitDevis">
            <!-- Photo du technicien -->
            <div class="flex items-center gap-4 mb-4 p-4 bg-gray-50 rounded-xl">
              <div class="w-14 h-14 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
                <img 
                  v-if="photoUrl" 
                  :src="photoUrl" 
                  :alt="user?.nom"
                  class="w-full h-full object-cover"
                  @error="(e) => e.target.style.display = 'none'"
                />
                <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-xl">
                  {{ user?.nom?.charAt(0) || 'T' }}
                </div>
              </div>
              <div>
                <p class="font-semibold text-gray-800">{{ user?.nom }}</p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-star text-yellow-400 mr-1"></i>
                  {{ user?.moyenne_note || 0 }}/5 ({{ user?.nombre_avis || 0 }} avis)
                </p>
              </div>
            </div>

            <!-- Montant main d'œuvre -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-money-bill-wave mr-1 text-blue-500"></i>
                Montant main d'œuvre (FCFA)
              </label>
              <input 
                type="number" 
                v-model="devisForm.montant" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 55000"
                required
                min="0"
              />
            </div>

            <!-- Frais de déplacement -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-car mr-1 text-blue-500"></i>
                Frais de déplacement (FCFA)
              </label>
              <input 
                type="number" 
                v-model="devisForm.frais_deplacement" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 5000"
                min="0"
              />
              <p class="text-xs text-gray-400 mt-1">Mettez 0 si déplacement inclus</p>
            </div>

            <!-- Total -->
            <div class="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div class="flex justify-between items-center">
                <span class="font-semibold text-gray-700">Total :</span>
                <span class="text-xl font-bold text-blue-600">
                  {{ (parseInt(devisForm.montant) || 0) + (parseInt(devisForm.frais_deplacement) || 0) }} FCFA
                </span>
              </div>
            </div>

            <!-- Date de visite -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-calendar-day mr-1 text-blue-500"></i>
                Date de visite
              </label>
              <input 
                type="date" 
                v-model="devisForm.date_visite" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p class="text-xs text-gray-400 mt-1">Choisissez la date d'intervention</p>
            </div>

            <!-- Heure de visite -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-clock mr-1 text-blue-500"></i>
                Heure de visite
              </label>
              <input 
                type="time" 
                v-model="devisForm.heure_visite" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p class="text-xs text-gray-400 mt-1">À quelle heure comptez-vous arriver ?</p>
            </div>

            <!-- Délai d'intervention -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-hourglass-half mr-1 text-blue-500"></i>
                Délai d'intervention (jours)
              </label>
              <input 
                type="number" 
                v-model="devisForm.delai_jours" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 1"
                required
                min="1"
              />
              <p class="text-xs text-gray-400 mt-1">Dans combien de jours pouvez-vous intervenir ?</p>
            </div>

            <!-- Message au client -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                <i class="fas fa-comment mr-1 text-blue-500"></i>
                Message au client
              </label>
              <textarea 
                v-model="devisForm.commentaire" 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Détails sur l'intervention, disponibilité, etc."
              ></textarea>
            </div>

            <div v-if="devisError" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              <i class="fas fa-exclamation-circle mr-2"></i>
              {{ devisError }}
            </div>

            <div class="flex gap-3">
              <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all flex-1" :disabled="devisLoading">
                <i v-if="devisLoading" class="fas fa-spinner fa-spin mr-2"></i>
                <i v-else class="fas fa-paper-plane mr-2"></i>
                {{ devisLoading ? 'Envoi...' : 'Envoyer le devis' }}
              </button>
              <button type="button" @click="closeModal" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg transition-all">
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const authStore = useAuthStore()
const user = computed(() => authStore.user)

const menuItems = [
  { path: '/technicien', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/technicien/demandes', label: 'Demandes disponibles', icon: 'fa-clipboard-list' },
  { path: '/technicien/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/technicien/interventions', label: 'Interventions', icon: 'fa-tools' },
  { path: '/technicien/profil', label: 'Mon profil', icon: 'fa-user' },
]

// === État ===
const demandes = ref([])
const loading = ref(false)
const filtre = ref('toutes')

// === Modal ===
const showModal = ref(false)
const selectedDemande = ref(null)
const devisLoading = ref(false)
const devisError = ref('')
const devisForm = ref({
  montant: '',
  frais_deplacement: 0,
  delai_jours: 1,
  commentaire: '',
  date_visite: '',
  heure_visite: ''
})

// === Computed ===
const demandesFiltrees = computed(() => {
  if (filtre.value === 'toutes') return demandes.value
  return demandes.value.filter(d => d.type === filtre.value)
})

// === Photo URL ===
const photoUrl = computed(() => {
  if (!user.value?.photo_url) return null
  const url = user.value.photo_url
  if (url.startsWith('http')) return url
  const baseUrl = 'http://localhost:5000'
  if (url.startsWith('uploads/')) return `${baseUrl}/${url}`
  if (url.startsWith('/')) return `${baseUrl}${url}`
  return `${baseUrl}/${url}`
})

// === Fonctions ===
const loadDemandes = async () => {
  loading.value = true
  try {
    const res = await api.get('/demandes/disponibles', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    demandes.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const refreshData = () => loadDemandes()

const ouvrirModalDevis = (demande) => {
  selectedDemande.value = demande
  devisForm.value = { 
    montant: '', 
    frais_deplacement: 0, 
    delai_jours: 1, 
    commentaire: '',
    date_visite: '',
    heure_visite: ''
  }
  devisError.value = ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedDemande.value = null
}

const submitDevis = async () => {
  devisError.value = ''
  devisLoading.value = true

  try {
    await api.post(`/demandes/${selectedDemande.value.id}/devis`, devisForm.value, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    closeModal()
    await loadDemandes()
  } catch (e) {
    if (e.response?.data?.message === 'Vous avez déjà envoyé un devis pour cette demande') {
      alert('Vous avez déjà envoyé un devis pour cette demande. Consultez-le dans "Mes devis".')
      closeModal()
    } else {
      devisError.value = e.response?.data?.message || 'Erreur lors de l\'envoi'
    }
  } finally {
    devisLoading.value = false
  }
}

onMounted(loadDemandes)
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>