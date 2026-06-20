<template>
  <DashboardLayout pageTitle="Gestion des techniciens" :menuItems="menuItems">
    <div class="flex justify-between items-center mb-6">
      <div>
        <p class="text-gray-500">Approuvez ou gérez les techniciens de la plateforme</p>
      </div>
      <button @click="refreshData" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-all">
        <i class="fas fa-sync-alt mr-2"></i>
        Actualiser
      </button>
    </div>

    <!-- Onglets -->
    <div class="flex gap-2 mb-6">
      <button @click="onglet = 'en_attente'" class="px-4 py-2 rounded-lg text-sm font-medium transition-all" :class="onglet === 'en_attente' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-clock mr-1"></i>
        En attente ({{ techniciensEnAttente.length }})
      </button>
      <button @click="onglet = 'actifs'" class="px-4 py-2 rounded-lg text-sm font-medium transition-all" :class="onglet === 'actifs' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-check-circle mr-1"></i>
        Actifs ({{ techniciensActifs.length }})
      </button>
      <button @click="onglet = 'suspendus'" class="px-4 py-2 rounded-lg text-sm font-medium transition-all" :class="onglet === 'suspendus' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
        <i class="fas fa-ban mr-1"></i>
        Suspendus ({{ techniciensSuspendus.length }})
      </button>
    </div>

    <!-- Liste des techniciens -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-500 mt-2">Chargement...</p>
      </div>

      <div v-else-if="techniciensFiltres.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-user-check"></i>
        </div>
        <p class="text-gray-500">Aucun technicien dans cette catégorie</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="tech in techniciensFiltres" :key="tech.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <!-- Photo -->
              <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg overflow-hidden flex-shrink-0">
                <img 
                  v-if="tech.photo_url" 
                  :src="getPhotoUrl(tech.photo_url)" 
                  :alt="tech.nom"
                  class="w-full h-full object-cover"
                  @error="(e) => e.target.style.display = 'none'"
                />
                <span v-else>{{ tech.nom?.charAt(0) || 'T' }}</span>
              </div>
              <div>
                <p class="font-medium text-gray-800">{{ tech.nom }}</p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-envelope mr-1"></i>
                  {{ tech.email }}
                </p>
                <p class="text-sm text-gray-500">
                  <i class="fas fa-tag mr-1"></i>
                  {{ tech.specialite || 'Non renseignée' }}
                </p>
                <p class="text-xs text-gray-400">
                  <i class="far fa-calendar-alt mr-1"></i>
                  Inscrit le {{ new Date(tech.created_at).toLocaleDateString('fr-FR') }}
                </p>
              </div>
            </div>
            <div class="flex gap-2">
              <button v-if="!tech.is_approved" @click="approuver(tech.id)" class="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-check mr-1"></i>
                Approuver
              </button>
              <button v-if="tech.is_active && tech.is_approved" @click="suspendre(tech.id)" class="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-pause mr-1"></i>
                Suspendre
              </button>
              <button v-if="!tech.is_active" @click="reactiver(tech.id)" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-play mr-1"></i>
                Réactiver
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
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js' // ✅ Import centralisé
import api from '../../api/axios'

// ✅ Utilisation du menu complet (incluant Catégories et Bannières)
const menuItems = adminMenuItems

const techniciens = ref([])
const loading = ref(false)
const onglet = ref('en_attente')

const techniciensEnAttente = computed(() => 
  techniciens.value.filter(t => !t.is_approved)
)

const techniciensActifs = computed(() => 
  techniciens.value.filter(t => t.is_approved && t.is_active)
)

const techniciensSuspendus = computed(() => 
  techniciens.value.filter(t => t.is_approved && !t.is_active)
)

const techniciensFiltres = computed(() => {
  if (onglet.value === 'en_attente') return techniciensEnAttente.value
  if (onglet.value === 'actifs') return techniciensActifs.value
  return techniciensSuspendus.value
})

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadTechniciens = async () => {
  loading.value = true
  try {
    const res = await api.get('/admin/techniciens/all', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    techniciens.value = res.data.data || []
  } catch (e) {
    console.error('Erreur:', e)
  } finally {
    loading.value = false
  }
}

const approuver = async (id) => {
  if (!confirm('Approuver ce technicien ?')) return
  try {
    await api.post(`/admin/techniciens/${id}/approuver`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadTechniciens()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const suspendre = async (id) => {
  if (!confirm('Suspendre ce technicien ?')) return
  try {
    await api.post(`/admin/techniciens/${id}/suspendre`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadTechniciens()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const reactiver = async (id) => {
  if (!confirm('Réactiver ce technicien ?')) return
  try {
    await api.post(`/admin/techniciens/${id}/reactiver`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadTechniciens()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const refreshData = () => {
  loadTechniciens()
}

onMounted(loadTechniciens)
</script>