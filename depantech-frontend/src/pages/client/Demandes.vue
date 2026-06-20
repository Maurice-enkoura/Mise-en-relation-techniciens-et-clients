<template>
  <DashboardLayout pageTitle="Mes demandes" :menuItems="menuItems">
    <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
      <div>
        <p class="text-gray-500">Gérez vos demandes en cours et en attente</p>
      </div>
      <button @click="$router.push('/client/demandes/nouvelle')" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-sm hover:shadow-md">
        <i class="fas fa-plus"></i>
        Nouvelle demande
      </button>
    </div>

    <!-- Filtres -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button @click="filtre = 'en_attente'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'en_attente' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-clock mr-1"></i> En attente
      </button>
      <button @click="filtre = 'en_cours'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'en_cours' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-spinner mr-1"></i> En cours
      </button>
      <button @click="filtre = 'terminee'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'terminee' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-check-circle mr-1"></i> Terminées
      </button>
      <button @click="filtre = 'toutes'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'toutes' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-list mr-1"></i> Toutes
      </button>
    </div>

    <!-- Liste des demandes -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-clipboard-list mr-2"></i>
          {{ demandesFiltrees.length }} demande(s)
        </span>
        <button @click="loadDemandes" class="text-xs text-gray-400 hover:text-gray-600 transition-colors">
          <i class="fas fa-sync-alt mr-1"></i>
          Actualiser
        </button>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="demandesFiltrees.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500">Aucune demande dans cette catégorie</p>
        <button @click="$router.push('/client/demandes/nouvelle')" class="mt-4 text-blue-600 font-medium hover:underline">
          <i class="fas fa-plus mr-1"></i>
          Publier votre première demande
        </button>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <!-- Utiliser le même affichage que précédemment -->
        <div v-for="d in demandesFiltrees" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <!-- ... (code identique à la version précédente) ... -->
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
const loading = ref(false)
const filtre = ref('en_attente')  // ✅ Par défaut : seulement les demandes en attente

const demandesFiltrees = computed(() => {
  if (filtre.value === 'toutes') return demandes.value
  return demandes.value.filter(d => d.statut === filtre.value)
})

const getPhotoUrl = (photoPath) => {
  // ... (identique)
}

const loadDemandes = async () => {
  loading.value = true
  try {
    const res = await api.get('/demandes/mes-demandes', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    demandes.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const accepterDevis = async (devisId) => { /* ... */ }
const refuserDevis = async (devisId) => { /* ... */ }
const evaluer = (demandeId) => { router.push(`/client/evaluation/${demandeId}`) }

onMounted(loadDemandes)
</script>