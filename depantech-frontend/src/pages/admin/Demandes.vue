<template>
  <DashboardLayout pageTitle="Modération des demandes" :menuItems="menuItems">
    <div class="flex justify-between items-center mb-6">
      <div>
        <p class="text-gray-500">Consultez et modérez toutes les demandes</p>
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
      <button @click="filtre = 'en_attente'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'en_attente' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-clock mr-1"></i>
        En attente
      </button>
      <button @click="filtre = 'en_cours'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'en_cours' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-spinner mr-1"></i>
        En cours
      </button>
      <button @click="filtre = 'terminee'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'terminee' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-check-circle mr-1"></i>
        Terminées
      </button>
    </div>

    <!-- Liste -->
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
        <p class="text-gray-500">Aucune demande trouvée</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="d in demandesFiltrees" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-center justify-between">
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
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-yellow-100 text-yellow-700': d.statut === 'en_attente',
                  'bg-blue-100 text-blue-700': d.statut === 'en_cours',
                  'bg-green-100 text-green-700': d.statut === 'terminee'
                }">
                  <i v-if="d.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                  <i v-else-if="d.statut === 'en_cours'" class="fas fa-spinner fa-spin mr-1"></i>
                  <i v-else class="fas fa-check mr-1"></i>
                  {{ d.statut }}
                </span>
              </div>
              <p class="font-medium text-gray-800">{{ d.titre }}</p>
              <p class="text-sm text-gray-600 line-clamp-1">{{ d.description }}</p>
              <div class="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-400">
                <span>
                  <i class="fas fa-user mr-1"></i>
                  {{ d.client_nom || 'Anonyme' }}
                </span>
                <span class="text-gray-300">|</span>
                <span>
                  <i class="far fa-calendar-alt mr-1"></i>
                  {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                </span>
                <span class="text-gray-300">|</span>
                <span>
                  <i class="fas fa-map-marker-alt mr-1"></i>
                  {{ d.adresse }}
                </span>
              </div>
            </div>
            <button @click="supprimerDemande(d.id)" class="text-red-500 hover:text-red-700 text-sm font-medium ml-4">
              <i class="fas fa-trash mr-1"></i>
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js' // ✅ Import du menu centralisé
import api from '../../api/axios'

// ✅ Utilisation du menu complet (avec Catégories et Bannières)
const menuItems = adminMenuItems

const demandes = ref([])
const loading = ref(false)
const filtre = ref('toutes')

const demandesFiltrees = computed(() => {
  if (filtre.value === 'toutes') return demandes.value
  return demandes.value.filter(d => d.statut === filtre.value)
})

const loadDemandes = async () => {
  loading.value = true
  try {
    const res = await api.get('/demandes/all', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    demandes.value = res.data.data || []
  } catch (e) {
    console.error('Erreur:', e)
  } finally {
    loading.value = false
  }
}

const supprimerDemande = async (id) => {
  if (!confirm('Supprimer cette demande ?')) return
  try {
    await api.delete(`/admin/demandes/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadDemandes()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const refreshData = () => {
  loadDemandes()
}

onMounted(loadDemandes)
</script>