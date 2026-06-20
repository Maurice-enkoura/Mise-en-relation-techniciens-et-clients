<template>
  <DashboardLayout pageTitle="Administration" :menuItems="menuItems">
    <!-- En-tête -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <p class="text-gray-500">Supervision de la plateforme DepanTech</p>
      </div>
      <button @click="refreshData" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-all">
        <i class="fas fa-sync-alt mr-2"></i>
        Actualiser
      </button>
    </div>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Clients</p>
            <p class="text-2xl font-bold text-gray-800">{{ stats.clients || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl">
            <i class="fas fa-users"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Techniciens actifs</p>
            <p class="text-2xl font-bold text-green-600">{{ stats.techniciens_actifs || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 text-xl">
            <i class="fas fa-user-cog"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">En attente</p>
            <p class="text-2xl font-bold text-yellow-600">{{ stats.techniciens_en_attente || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 text-xl">
            <i class="fas fa-clock"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Interventions</p>
            <p class="text-2xl font-bold text-purple-600">{{ stats.interventions_terminees || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 text-xl">
            <i class="fas fa-check-circle"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Demandes et Actions -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Dernières demandes -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h3 class="font-semibold text-gray-800">
              <i class="fas fa-clipboard-list text-blue-600 mr-2"></i>
              Dernières demandes
            </h3>
          </div>
          <button @click="$router.push('/admin/demandes')" class="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Voir toutes <i class="fas fa-arrow-right ml-1"></i>
          </button>
        </div>

        <div v-if="loading" class="text-center py-8">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        </div>

        <div v-else-if="dernieresDemandes.length === 0" class="text-center py-8 text-gray-500">
          <i class="fas fa-inbox text-4xl text-gray-300 mb-2 block"></i>
          Aucune demande récente
        </div>

        <div v-else class="divide-y divide-gray-100">
          <div v-for="d in dernieresDemandes" :key="d.id" class="px-6 py-3 hover:bg-gray-50 transition-colors">
            <div class="flex justify-between items-center">
              <div>
                <p class="font-medium text-gray-800">{{ d.titre }}</p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-user mr-1"></i>
                  {{ d.client_nom || 'Anonyme' }}
                  <span class="mx-2">•</span>
                  {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                </p>
              </div>
              <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                'bg-yellow-100 text-yellow-700': d.statut === 'en_attente',
                'bg-blue-100 text-blue-700': d.statut === 'en_cours',
                'bg-green-100 text-green-700': d.statut === 'terminee'
              }">
                {{ d.statut }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions rapides -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="font-semibold text-gray-800 mb-4">
          <i class="fas fa-bolt text-blue-600 mr-2"></i>
          Actions rapides
        </h3>
        <div class="space-y-3">
          <button @click="$router.push('/admin/techniciens')" class="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <i class="fas fa-user-check"></i>
            </div>
            <div>
              <p class="font-medium text-gray-800">Approuver des techniciens</p>
              <p class="text-sm text-gray-500">{{ stats.techniciens_en_attente || 0 }} technicien(s) en attente</p>
            </div>
            <i class="fas fa-chevron-right ml-auto text-gray-400"></i>
          </button>

          <button @click="$router.push('/admin/demandes')" class="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left">
            <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
              <i class="fas fa-list"></i>
            </div>
            <div>
              <p class="font-medium text-gray-800">Modérer les demandes</p>
              <p class="text-sm text-gray-500">Voir et gérer toutes les demandes</p>
            </div>
            <i class="fas fa-chevron-right ml-auto text-gray-400"></i>
          </button>

          <button @click="$router.push('/admin/users')" class="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left">
            <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
              <i class="fas fa-users-cog"></i>
            </div>
            <div>
              <p class="font-medium text-gray-800">Gérer les utilisateurs</p>
              <p class="text-sm text-gray-500">Voir tous les utilisateurs</p>
            </div>
            <i class="fas fa-chevron-right ml-auto text-gray-400"></i>
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

// Plus de menuItems ici, le layout le gère en fonction du rôle

const stats = ref({})
const dernieresDemandes = ref([])
const loading = ref(false)

const loadData = async () => {
  loading.value = true
  try {
    const [statsRes, demandesRes] = await Promise.all([
      api.get('/admin/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
      api.get('/demandes/all', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
    ])
    
    stats.value = statsRes.data.data || {}
    dernieresDemandes.value = (demandesRes.data.data || []).slice(0, 5)
  } catch (e) {
    console.error('Erreur chargement données:', e)
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  loadData()
}

onMounted(loadData)
</script>