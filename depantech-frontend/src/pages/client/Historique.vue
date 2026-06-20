<template>
  <DashboardLayout pageTitle="Historique" :menuItems="menuItems">
    <!-- En-tête -->
    <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
      <div>
        <p class="text-gray-500">Retrouvez toutes vos demandes passées et leur suivi</p>
      </div>
      <div class="flex gap-2">
        <button @click="exporterHistorique" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-all">
          <i class="fas fa-download mr-2"></i>
          Exporter
        </button>
        <button @click="refreshData" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-all">
          <i class="fas fa-sync-alt mr-2"></i>
          Actualiser
        </button>
      </div>
    </div>

    <!-- Filtres -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1">
          <div class="relative">
            <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              v-model="searchQuery"
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
              placeholder="Rechercher une demande..."
            />
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <select v-model="filtreStatut" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-sm">
            <option value="tous">Tous les statuts</option>
            <option value="en_attente"> En attente</option>
            <option value="en_cours"> En cours</option>
            <option value="terminee"> Terminée</option>
          </select>
          <select v-model="filtreType" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-sm">
            <option value="tous">Tous les types</option>
            <option value="panne"> Panne</option>
            <option value="besoin"> Besoin</option>
          </select>
          <select v-model="filtrePeriode" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-sm">
            <option value="tous">Toutes les périodes</option>
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">90 derniers jours</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Statistiques historiques -->
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-gray-800">{{ historiqueFiltre.length }}</p>
        <p class="text-xs text-gray-500">Total</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-yellow-600">{{ historiqueFiltre.filter(d => d.statut === 'en_attente').length }}</p>
        <p class="text-xs text-gray-500">En attente</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-blue-600">{{ historiqueFiltre.filter(d => d.statut === 'en_cours').length }}</p>
        <p class="text-xs text-gray-500">En cours</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-green-600">{{ historiqueFiltre.filter(d => d.statut === 'terminee').length }}</p>
        <p class="text-xs text-gray-500">Terminées</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-blue-600">{{ historiqueFiltre.filter(d => d.type === 'besoin').length }}</p>
        <p class="text-xs text-gray-500">Besoin / Installation</p>
      </div>
    </div>

    <!-- Liste historique -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-history mr-2"></i>
          {{ historiqueFiltre.length }} demande(s) trouvée(s)
        </span>
        <span class="text-xs text-gray-400">
          <i class="fas fa-sort-amount-down mr-1"></i>
          Plus récentes d'abord
        </span>
      </div>

      <div v-if="chargement" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-500 mt-2">Chargement de l'historique...</p>
      </div>

      <div v-else-if="historiqueFiltre.length === 0" class="text-center py-12">
        <div class="text-5xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500 text-lg">Aucune demande dans l'historique</p>
        <p class="text-sm text-gray-400">Vos demandes passées apparaîtront ici</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <!-- Boucle sur les demandes filtrées -->
        <div v-for="demande in historiqueFiltre" :key="demande.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div class="flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-red-100 text-red-700': demande.type === 'panne',
                  'bg-blue-100 text-blue-700': demande.type === 'besoin'
                }">
                  <i v-if="demande.type === 'panne'" class="fas fa-wrench mr-1"></i>
                  <i v-else class="fas fa-tools mr-1"></i>
                  {{ demande.type === 'panne' ? 'Panne' : 'Besoin' }}
                </span>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                  <i class="fas fa-tag mr-1"></i>
                  {{ demande.categorie_nom || 'Non catégorisé' }}
                </span>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-yellow-100 text-yellow-700': demande.statut === 'en_attente',
                  'bg-blue-100 text-blue-700': demande.statut === 'en_cours',
                  'bg-green-100 text-green-700': demande.statut === 'terminee'
                }">
                  <i v-if="demande.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                  <i v-else-if="demande.statut === 'en_cours'" class="fas fa-spinner fa-spin mr-1"></i>
                  <i v-else class="fas fa-check mr-1"></i>
                  {{ demande.statut }}
                </span>
              </div>
              <p class="font-medium text-gray-800">{{ demande.titre }}</p>
              <p class="text-sm text-gray-600 line-clamp-1">{{ demande.description }}</p>
              <div class="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-400">
                <span>
                  <i class="far fa-calendar-alt mr-1"></i>
                  {{ new Date(demande.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }}
                </span>
                <span class="text-gray-300">|</span>
                <span>
                  <i class="far fa-clock mr-1"></i>
                  {{ new Date(demande.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
                </span>
                <span class="text-gray-300">|</span>
                <span>
                  <i class="fas fa-map-marker-alt mr-1"></i>
                  {{ demande.adresse }}
                </span>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <!-- ✅ Lien vers le détail -->
              <router-link :to="'/client/demandes/' + demande.id" class="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap">
                Détails <i class="fas fa-arrow-right ml-1"></i>
              </router-link>
              <span v-if="demande.statut === 'terminee'" class="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
                <i class="fas fa-check-circle mr-1"></i>
                Terminée
              </span>
              <span v-if="demande.statut === 'en_attente'" class="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
                <i class="fas fa-clock mr-1"></i>
                En attente
              </span>
            </div>
          </div>

          <!-- Timeline (pour les terminées) -->
          <div v-if="demande.statut === 'terminee'" class="mt-3 pt-3 border-t border-gray-100">
            <div class="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
              <span class="flex items-center gap-1">
                <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                Demande créée
              </span>
              <span class="text-gray-300">—</span>
              <span class="flex items-center gap-1">
                <span class="w-2 h-2 bg-yellow-500 rounded-full"></span>
                Devis accepté
              </span>
              <span class="text-gray-300">—</span>
              <span class="flex items-center gap-1">
                <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                Intervention en cours
              </span>
              <span class="text-gray-300">—</span>
              <span class="flex items-center gap-1">
                <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                Terminée
              </span>
            </div>
          </div>

          <!-- ✅ Affichage des devis (pour toutes les demandes ayant des devis) -->
          <div v-if="demande.devis && demande.devis.length > 0" class="mt-3 pt-3 border-t border-gray-100">
            <p class="text-xs text-gray-500 font-medium mb-2">
              <i class="fas fa-file-invoice mr-1"></i> Devis reçus ({{ demande.devis.length }})
            </p>
            <div class="space-y-2">
              <div v-for="dev in demande.devis" :key="dev.id" class="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                <div class="flex items-center gap-3 flex-wrap">
                  <!-- Photo du technicien (optionnel, affiché en petit) -->
                  <div class="w-6 h-6 rounded-full bg-blue-100 overflow-hidden flex-shrink-0">
                    <img v-if="dev.technicien_photo" :src="getPhotoUrl(dev.technicien_photo)" class="w-full h-full object-cover" />
                    <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-xs">
                      {{ dev.technicien_nom?.charAt(0) || 'T' }}
                    </div>
                  </div>
                  <span class="font-medium text-gray-700">{{ dev.technicien_nom || 'Technicien' }}</span>
                  <span class="font-semibold text-blue-600">{{ dev.montant }} FCFA</span>
                  <span class="text-gray-400 text-xs">{{ dev.delai_jours }} jour(s)</span>
                  <span v-if="dev.commentaire" class="text-gray-400 text-xs italic">"{{ dev.commentaire }}"</span>
                </div>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-yellow-100 text-yellow-700': dev.statut === 'en_attente',
                  'bg-green-100 text-green-700': dev.statut === 'accepte',
                  'bg-red-100 text-red-700': dev.statut === 'refuse'
                }">
                  {{ dev.statut }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="historiqueFiltre.length > 0" class="px-6 py-3 border-t border-gray-200 flex justify-between items-center">
        <span class="text-sm text-gray-500">
          Affichage de {{ (page - 1) * itemsParPage + 1 }} à {{ Math.min(page * itemsParPage, historiqueFiltre.length) }} sur {{ historiqueFiltre.length }}
        </span>
        <div class="flex gap-2">
          <button @click="page--" :disabled="page === 1" class="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            <i class="fas fa-chevron-left"></i>
          </button>
          <span class="px-3 py-1 text-sm font-medium text-gray-600">{{ page }} / {{ totalPages }}</span>
          <button @click="page++" :disabled="page === totalPages" class="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const router = useRouter()

const menuItems = [
  { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
  { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
  { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
]

const demandes = ref([])
const chargement = ref(false)
const searchQuery = ref('')
const filtreStatut = ref('tous')
const filtreType = ref('tous')
const filtrePeriode = ref('tous')
const page = ref(1)
const itemsParPage = ref(10)

const totalPages = computed(() => {
  return Math.ceil(historiqueFiltre.value.length / itemsParPage.value)
})

const historiqueFiltre = computed(() => {
  let result = demandes.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(d =>
      d.titre?.toLowerCase().includes(query) ||
      d.description?.toLowerCase().includes(query)
    )
  }

  if (filtreStatut.value !== 'tous') {
    result = result.filter(d => d.statut === filtreStatut.value)
  }

  if (filtreType.value !== 'tous') {
    result = result.filter(d => d.type === filtreType.value)
  }

  if (filtrePeriode.value !== 'tous') {
    const jours = parseInt(filtrePeriode.value)
    const dateLimite = new Date()
    dateLimite.setDate(dateLimite.getDate() - jours)
    result = result.filter(d => new Date(d.created_at) >= dateLimite)
  }

  result = result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const start = (page.value - 1) * itemsParPage.value
  const end = start + itemsParPage.value
  return result.slice(start, end)
})

// Fonction utilitaire pour les photos
const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadHistorique = async () => {
  chargement.value = true
  try {
    const res = await api.get('/demandes/mes-demandes', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    // L'API renvoie déjà les devis dans chaque demande (grâce à la jointure dans le backend)
    demandes.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    chargement.value = false
  }
}

const refreshData = () => {
  loadHistorique()
}

const exporterHistorique = () => {
  const data = demandes.value.map(d => ({
    Titre: d.titre,
    Type: d.type === 'panne' ? 'Panne' : 'Besoin',
    Statut: d.statut,
    Catégorie: d.categorie_nom || 'Non catégorisé',
    Description: d.description,
    Adresse: d.adresse,
    Date: new Date(d.created_at).toLocaleDateString('fr-FR')
  }))

  const headers = Object.keys(data[0] || {}).join(',')
  const rows = data.map(row => Object.values(row).join(','))
  const csv = [headers, ...rows].join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `historique_demandes_${new Date().toISOString().slice(0,10)}.csv`
  link.click()
}

onMounted(loadHistorique)
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>