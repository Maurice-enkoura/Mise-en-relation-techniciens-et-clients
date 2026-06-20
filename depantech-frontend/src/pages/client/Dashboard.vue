<template>
  <DashboardLayout pageTitle="Tableau de bord" :menuItems="menuItems">
    <!-- Section de bienvenue -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white mb-8 shadow-lg">
      <div class="flex justify-between items-start">
        <div>
          <h1 class="text-2xl font-bold mb-2">Bonjour {{ user?.nom }}</h1>
          <p class="text-blue-200">Bienvenue sur votre espace client</p>
        </div>
        <div class="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-sm">
          <i class="fas fa-star text-yellow-300 mr-2"></i>
          Client depuis
          <span v-if="user?.created_at && !isNaN(new Date(user.created_at).getFullYear())">
            {{ new Date(user.created_at).getFullYear() }}
          </span>
          <span v-else>aujourd'hui</span>
        </div>
      </div>
    </div>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Total demandes</p>
            <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl">
            <i class="fas fa-clipboard-list"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">En attente</p>
            <p class="text-2xl font-bold text-yellow-600">{{ stats.enAttente }}</p>
          </div>
          <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 text-xl">
            <i class="fas fa-clock"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">En cours</p>
            <p class="text-2xl font-bold text-blue-600">{{ stats.enCours }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl">
            <i class="fas fa-spinner"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Terminées</p>
            <p class="text-2xl font-bold text-green-600">{{ stats.terminees }}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 text-xl">
            <i class="fas fa-check-circle"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions rapides -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <button @click="$router.push('/client/demandes')" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md transition-all group">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-xl group-hover:scale-110 transition-transform">
            <i class="fas fa-plus"></i>
          </div>
          <div>
            <p class="font-semibold text-gray-800">Nouvelle demande</p>
            <p class="text-sm text-gray-500">Publiez une panne ou un besoin</p>
          </div>
        </div>
      </button>
      <button @click="$router.push('/client/devis')" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md transition-all group">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 text-xl group-hover:scale-110 transition-transform">
            <i class="fas fa-file-invoice-dollar"></i>
          </div>
          <div>
            <p class="font-semibold text-gray-800">Mes devis</p>
            <p class="text-sm text-gray-500">Consultez vos devis reçus</p>
          </div>
        </div>
      </button>
      <button @click="$router.push('/client/historique')" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md transition-all group">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 text-xl group-hover:scale-110 transition-transform">
            <i class="fas fa-history"></i>
          </div>
          <div>
            <p class="font-semibold text-gray-800">Historique</p>
            <p class="text-sm text-gray-500">Voir toutes vos demandes</p>
          </div>
        </div>
      </button>
    </div>

    <!-- Dernières demandes actives (uniquement non terminées) -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h3 class="font-semibold text-gray-800">Dernières demandes actives</h3>
          <p class="text-sm text-gray-500">Vos demandes en attente ou en cours</p>
        </div>
        <button @click="$router.push('/client/demandes')" class="text-blue-600 hover:text-blue-700 text-sm font-medium">
          Voir toutes <i class="fas fa-arrow-right ml-1"></i>
        </button>
      </div>

      <div v-if="loading" class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-500 mt-2">Chargement...</p>
      </div>

      <div v-else-if="demandesActives.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500">Aucune demande active</p>
        <button @click="$router.push('/client/demandes')" class="mt-4 text-blue-600 font-medium hover:underline">
          <i class="fas fa-plus mr-1"></i>
          Publier votre première demande
        </button>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="d in demandesActives.slice(0, 3)" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-1">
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
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-yellow-100 text-yellow-700': d.statut === 'en_attente',
                  'bg-blue-100 text-blue-700': d.statut === 'en_cours'
                }">
                  <i v-if="d.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                  <i v-else-if="d.statut === 'en_cours'" class="fas fa-spinner fa-spin mr-1"></i>
                  {{ d.statut }}
                </span>
              </div>
              <p class="font-medium text-gray-800">{{ d.titre }}</p>
              <p class="text-sm text-gray-500 line-clamp-1">{{ d.description }}</p>
              <p class="text-xs text-gray-400 mt-1">
                <i class="far fa-calendar-alt mr-1"></i>
                {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                <span class="mx-2">•</span>
                <i class="fas fa-map-marker-alt mr-1"></i>
                {{ d.adresse }}
              </p>
            </div>
            <button @click="$router.push(`/client/demandes/${d.id}`)" class="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap">
              Voir <i class="fas fa-arrow-right ml-1"></i>
            </button>
          </div>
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
  { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
  { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
  { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
]

const demandes = ref([])
const loading = ref(false)
const stats = ref({ total: 0, enAttente: 0, enCours: 0, terminees: 0 })

// ✅ Computed : uniquement les demandes actives (non terminées)
const demandesActives = computed(() => {
  return demandes.value.filter(d => d.statut !== 'terminee')
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await api.get('/demandes/mes-demandes', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    demandes.value = res.data.data || []
    
    stats.value.total = demandes.value.length
    stats.value.enAttente = demandes.value.filter(d => d.statut === 'en_attente').length
    stats.value.enCours = demandes.value.filter(d => d.statut === 'en_cours').length
    stats.value.terminees = demandes.value.filter(d => d.statut === 'terminee').length
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>