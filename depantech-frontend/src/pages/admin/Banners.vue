<template>
  <DashboardLayout pageTitle="Gestion des bannières" :menuItems="menuItems">
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <p class="text-gray-500">Gérez les bannières publicitaires de la page d'accueil</p>
      <div class="flex gap-2">
        <button @click="openCreatePage" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-all">
          <i class="fas fa-plus mr-1"></i> Nouvelle bannière
        </button>
      </div>
    </div>

    <!-- Statistiques -->
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-gray-800">{{ banners.length }}</p>
        <p class="text-xs text-gray-500">Total</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-green-600">{{ banners.filter(b => b.status_display === 'active').length }}</p>
        <p class="text-xs text-gray-500">Actives</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-yellow-600">{{ banners.filter(b => b.status_display === 'coming').length }}</p>
        <p class="text-xs text-gray-500">À venir</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-red-600">{{ banners.filter(b => b.status_display === 'expired').length }}</p>
        <p class="text-xs text-gray-500">Expirées</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
        <p class="text-2xl font-bold text-blue-600">{{ totalClicks }}</p>
        <p class="text-xs text-gray-500">Total clics</p>
      </div>
    </div>

    <!-- Filtres -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button @click="filtre = 'all'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        Toutes ({{ banners.length }})
      </button>
      <button @click="filtre = 'active'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'active' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-check-circle mr-1"></i> Actives ({{ banners.filter(b => b.status_display === 'active').length }})
      </button>
      <button @click="filtre = 'coming'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'coming' ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-clock mr-1"></i> À venir ({{ banners.filter(b => b.status_display === 'coming').length }})
      </button>
      <button @click="filtre = 'expired'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="filtre === 'expired' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-times-circle mr-1"></i> Expirées ({{ banners.filter(b => b.status_display === 'expired').length }})
      </button>
    </div>

    <!-- Liste -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-images mr-2"></i> {{ bannersFiltrees.length }} bannière(s)
        </span>
        <button @click="loadBanners" class="text-xs text-gray-400 hover:text-gray-600">
          <i class="fas fa-sync-alt mr-1"></i> Actualiser
        </button>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="bannersFiltrees.length === 0" class="text-center py-12 text-gray-500">
        <i class="fas fa-image text-3xl text-gray-300 mb-2 block"></i>
        Aucune bannière dans cette catégorie.
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="banner in bannersFiltrees" :key="banner.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-start gap-4">
            <!-- Image -->
            <div class="w-32 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
              <img 
                :src="getPhotoUrl(banner.image_url)" 
                :alt="banner.title"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
            </div>
            <!-- Infos -->
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-medium text-gray-800 truncate">{{ banner.title }}</p>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-green-100 text-green-700': banner.status_display === 'active',
                  'bg-yellow-100 text-yellow-700': banner.status_display === 'coming',
                  'bg-red-100 text-red-700': banner.status_display === 'expired',
                  'bg-gray-100 text-gray-500': !banner.is_active
                }">
                  {{ banner.is_active ? (banner.status_display === 'active' ? 'Active' : banner.status_display === 'coming' ? 'À venir' : 'Expirée') : 'Inactive' }}
                </span>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 text-purple-700">
                  {{ banner.position || 'hero' }}
                </span>
              </div>
              <p class="text-sm text-gray-500 truncate">{{ banner.description || 'Aucune description' }}</p>
              <div class="flex flex-wrap items-center gap-4 mt-1 text-xs text-gray-400">
                <span><i class="far fa-calendar mr-1"></i> Pub. : {{ formatDate(banner.scheduled_publish_at) || 'Immédiate' }}</span>
                <span><i class="far fa-calendar-alt mr-1"></i> Exp. : {{ formatDate(banner.scheduled_expire_at) || 'Illimitée' }}</span>
                <span><i class="fas fa-mouse-pointer mr-1"></i> {{ banner.clicks || 0 }} clics</span>
                <span><i class="fas fa-eye mr-1"></i> {{ banner.views || 0 }} vues</span>
                <span>Ordre : {{ banner.order_index || 0 }}</span>
              </div>
            </div>
            <!-- Actions -->
            <div class="flex flex-col gap-1 flex-shrink-0">
              <router-link :to="`/admin/banners/edit/${banner.id}`" class="text-blue-600 hover:text-blue-800 text-sm transition-all px-3 py-1 rounded-lg hover:bg-blue-50">
                <i class="fas fa-edit"></i> Modifier
              </router-link>
              <button @click="deleteBanner(banner.id)" class="text-red-500 hover:text-red-700 text-sm transition-all px-3 py-1 rounded-lg hover:bg-red-50">
                <i class="fas fa-trash"></i> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js'
import api from '../../api/axios'

const router = useRouter()
const menuItems = adminMenuItems

const banners = ref([])
const loading = ref(false)
const filtre = ref('all')

const bannersFiltrees = computed(() => {
  if (filtre.value === 'all') return banners.value
  return banners.value.filter(b => b.status_display === filtre.value)
})

const totalClicks = computed(() => {
  return banners.value.reduce((sum, b) => sum + (b.clicks || 0), 0)
})

const getPhotoUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const baseUrl = 'http://localhost:5000'
  if (path.startsWith('uploads/')) return `${baseUrl}/${path}`
  if (path.startsWith('/')) return `${baseUrl}${path}`
  return `${baseUrl}/${path}`
}

const formatDate = (date) => {
  if (!date) return null
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

const loadBanners = async () => {
  loading.value = true
  try {
    const res = await api.get('/admin/banners', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    banners.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const openCreatePage = () => {
  router.push('/admin/banners/create')
}

const deleteBanner = async (id) => {
  if (!confirm('Supprimer cette bannière définitivement ?')) return
  try {
    await api.delete(`/admin/banners/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadBanners()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

onMounted(loadBanners)
</script>