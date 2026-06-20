<template>
  <DashboardLayout pageTitle="Gestion des utilisateurs" :menuItems="menuItems">
    <div class="flex justify-between items-center mb-6">
      <div>
        <p class="text-gray-500">Consultez tous les utilisateurs de la plateforme</p>
      </div>
      <button @click="refreshData" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-all">
        <i class="fas fa-sync-alt mr-2"></i>
        Actualiser
      </button>
    </div>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Total</p>
          <p class="text-xl font-bold text-gray-800">{{ users.length }}</p>
        </div>
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
          <i class="fas fa-users"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Clients</p>
          <p class="text-xl font-bold text-gray-800">{{ users.filter(u => u.role === 'client').length }}</p>
        </div>
        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
          <i class="fas fa-user"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Techniciens</p>
          <p class="text-xl font-bold text-gray-800">{{ users.filter(u => u.role === 'technicien').length }}</p>
        </div>
        <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
          <i class="fas fa-user-cog"></i>
        </div>
      </div>
    </div>

    <!-- Liste -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-list mr-2"></i>
          {{ users.length }} utilisateur(s)
        </span>
        <span class="text-xs text-gray-400">
          <i class="fas fa-sort-amount-down mr-1"></i>
          Inscrits récemment
        </span>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="users.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-users-slash"></i>
        </div>
        <p class="text-gray-500">Aucun utilisateur</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="u in users" :key="u.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold flex-shrink-0 overflow-hidden">
                <img 
                  v-if="u.photo_url" 
                  :src="getPhotoUrl(u.photo_url)" 
                  :alt="u.nom"
                  class="w-full h-full object-cover"
                  @error="(e) => e.target.style.display = 'none'"
                />
                <span v-else>{{ u.nom?.charAt(0) || 'U' }}</span>
              </div>
              <div>
                <p class="font-medium text-gray-800">{{ u.nom }}</p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-envelope mr-1"></i>
                  {{ u.email }}
                </p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-user-tag mr-1"></i>
                  {{ u.role }}
                  <span v-if="u.role === 'technicien' && u.is_approved" class="ml-2 text-green-600 text-xs">
                    <i class="fas fa-check-circle mr-1"></i>
                    Approuvé
                  </span>
                  <span v-if="u.role === 'technicien' && !u.is_approved" class="ml-2 text-yellow-600 text-xs">
                    <i class="fas fa-clock mr-1"></i>
                    En attente
                  </span>
                  <span v-if="!u.is_active" class="ml-2 text-red-600 text-xs">
                    <i class="fas fa-ban mr-1"></i>
                    Suspendu
                  </span>
                </p>
              </div>
            </div>
            <div class="text-xs text-gray-400">
              <i class="far fa-calendar-alt mr-1"></i>
              {{ new Date(u.created_at).toLocaleDateString('fr-FR') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js' // ✅ Import centralisé
import api from '../../api/axios'

// ✅ Utilisation du menu complet (incluant Catégories et Bannières)
const menuItems = adminMenuItems

const users = ref([])
const loading = ref(false)

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await api.get('/admin/users', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    users.value = res.data.data || []
  } catch (e) {
    console.error('Erreur:', e)
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  loadUsers()
}

onMounted(loadUsers)
</script>