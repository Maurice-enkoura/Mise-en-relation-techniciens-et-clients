<template>
  <DashboardLayout pageTitle="Espace Technicien" :menuItems="menuItems">
    <!-- ============ SECTION BIENVENUE ============ -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white mb-8 shadow-lg">
      <div class="flex justify-between items-start">
        <div>
          <h1 class="text-2xl font-bold mb-2">Bonjour {{ user?.nom }}</h1>
          <p class="text-blue-200">Espace technicien DepanTech</p>
        </div>
        <div class="flex items-center gap-3">
          <!-- ✅ Bouton Rafraîchir -->
          <button @click="refreshTechnicienData" class="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg text-sm transition-all flex items-center gap-1">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': refreshing }"></i>
            Rafraîchir
          </button>
          <div class="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-sm flex items-center gap-2">
            <i class="fas fa-star text-yellow-300"></i>
            {{ user?.moyenne_note || 0 }}/5
            <span class="text-white/70">({{ user?.nombre_avis || 0 }} avis)</span>
          </div>
        </div>
      </div>

      <!-- ✅ Le message disparaît instantanément quand is_approved devient true -->
      <div v-if="!user?.is_approved && !loadingApproval" class="mt-4 bg-yellow-500/30 border border-yellow-400/50 rounded-xl px-4 py-2 text-sm text-yellow-100 flex justify-between items-center">
        <span><i class="fas fa-clock mr-2"></i> Votre compte est en attente de validation par l'administrateur.</span>
        <button @click="refreshTechnicienData" class="text-yellow-100 hover:text-white text-xs underline">
          Vérifier maintenant
        </button>
      </div>
      <!-- ✅ Message de succès quand approuvé -->
      <div v-if="user?.is_approved && showApprovedMessage" class="mt-4 bg-green-500/30 border border-green-400/50 rounded-xl px-4 py-2 text-sm text-green-100">
        <i class="fas fa-check-circle mr-2"></i> ✅ Votre compte a été validé ! Vous pouvez maintenant répondre aux demandes.
      </div>
    </div>

    <!-- ============ STATISTIQUES (inchangé) ============ -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Demandes disponibles</p>
            <p class="text-2xl font-bold text-blue-600">{{ stats.disponibles }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl">
            <i class="fas fa-clipboard-list"></i>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Mes devis</p>
            <p class="text-2xl font-bold text-yellow-600">{{ stats.devis }}</p>
          </div>
          <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 text-xl">
            <i class="fas fa-file-invoice-dollar"></i>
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

    <!-- ============ DEMANDES DISPONIBLES (inchangé) ============ -->
    <!-- ... garder le reste identique ... -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h3 class="font-semibold text-gray-800">
            <i class="fas fa-clipboard-list text-blue-600 mr-2"></i>
            Demandes disponibles
          </h3>
          <p class="text-sm text-gray-500">Dans votre spécialité et votre zone</p>
        </div>
        <button @click="$router.push('/technicien/demandes')" class="text-blue-600 hover:text-blue-700 text-sm font-medium">
          Voir toutes <i class="fas fa-arrow-right ml-1"></i>
        </button>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p class="text-gray-500 mt-2">Chargement...</p>
      </div>

      <div v-else-if="demandesDisponibles.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500">Aucune demande disponible dans votre secteur</p>
        <p class="text-sm text-gray-400">Vérifiez votre spécialité et votre rayon d'intervention</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="d in demandesDisponibles.slice(0, 3)" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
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
                <span class="text-xs text-gray-400">
                  <i class="fas fa-map-marker-alt mr-1"></i>
                  {{ d.distance || '?' }} km
                </span>
              </div>
              <p class="font-medium text-gray-800">{{ d.titre }}</p>
              <p class="text-sm text-gray-500 line-clamp-1">{{ d.description }}</p>
              <p class="text-xs text-gray-400 mt-1">
                <i class="far fa-calendar-alt mr-1"></i>
                {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                <span class="mx-2">•</span>
                {{ d.nb_devis_recus || 0 }}/5 devis reçus
              </p>
            </div>
            <button @click="ouvrirModalDevis(d)" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm transition-all ml-4">
              <i class="fas fa-paper-plane mr-1"></i>
              Devis
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ MODAL ENVOI DE DEVIS (inchangé) ============ -->
    <!-- ... -->

    <!-- ============ MES ÉVALUATIONS (inchangé) ============ -->
    <!-- ... -->

    <!-- ============ NOTIFICATIONS (inchangé) ============ -->
    <!-- ... -->
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const authStore = useAuthStore()
const user = computed(() => authStore.user)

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

const menuItems = [
  { path: '/technicien', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/technicien/demandes', label: 'Demandes disponibles', icon: 'fa-clipboard-list' },
  { path: '/technicien/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/technicien/interventions', label: 'Interventions', icon: 'fa-tools' },
  { path: '/technicien/profil', label: 'Mon profil', icon: 'fa-user' },
]

// === ÉTATS ===
const demandesDisponibles = ref([])
const loading = ref(false)
const stats = ref({ disponibles: 0, devis: 0, enCours: 0, terminees: 0 })
const evaluations = ref([])
const loadingEvaluations = ref(false)
const notifications = ref([])
const refreshing = ref(false)
const showApprovedMessage = ref(false)
const loadingApproval = ref(false)

// === MODAL DEVIS ===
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

// ============ CHARGEMENT DES DONNÉES ============
const loadData = async () => {
  loading.value = true
  try {
    const [demandesRes, devisRes, interRes] = await Promise.all([
      api.get('/demandes/disponibles', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
      api.get('/technicien/devis', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
      api.get('/technicien/interventions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
    ])
    
    demandesDisponibles.value = demandesRes.data.data || []
    const devis = devisRes.data.data || []
    const interventions = interRes.data.data || []
    
    stats.value.disponibles = demandesDisponibles.value.length
    stats.value.devis = devis.length
    stats.value.enCours = interventions.filter(i => i.statut === 'en_cours').length
    stats.value.terminees = interventions.filter(i => i.statut === 'terminee').length
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// ============ CHARGEMENT DES ÉVALUATIONS ============
const loadEvaluations = async () => {
  loadingEvaluations.value = true
  try {
    const res = await api.get(`/techniciens/${user.value.id}/evaluations`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    evaluations.value = res.data.data || []
    const recent = evaluations.value.slice(0, 3)
    notifications.value = recent.map(e => 
      `${e.client_nom} vous a attribué ${e.note} étoile${e.note > 1 ? 's' : ''} : ${e.commentaire || 'Pas de commentaire'}`
    )
  } catch (e) {
    console.error('Erreur chargement évaluations:', e)
  } finally {
    loadingEvaluations.value = false
  }
}

// ============ RAFRAÎCHIR LE PROFIL (avec gestion d'état) ============
const refreshTechnicienData = async () => {
  refreshing.value = true
  try {
    const res = await api.get('/auth/me', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    if (res.data.success) {
      const updatedUser = res.data.data
      // ✅ Comparer l'ancien et le nouveau is_approved
      const wasApproved = authStore.user?.is_approved
      authStore.user = { ...authStore.user, ...updatedUser }
      localStorage.setItem('user', JSON.stringify(authStore.user))
      
      // ✅ Si le statut est passé de false à true, afficher un message de succès
      if (!wasApproved && updatedUser.is_approved === 1) {
        showApprovedMessage.value = true
        setTimeout(() => {
          showApprovedMessage.value = false
        }, 5000)
      }
      loadingApproval.value = false
    }
  } catch (e) {
    console.error('Erreur rafraîchissement profil:', e)
  } finally {
    refreshing.value = false
  }
}

// ============ MODAL DEVIS - ACTIONS ============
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
    await loadData()
  } catch (e) {
    devisError.value = e.response?.data?.message || 'Erreur lors de l\'envoi'
  } finally {
    devisLoading.value = false
  }
}

// ============ POLLING POUR RAFRAÎCHIR LE STATUT ============
let refreshInterval = null

onMounted(async () => {
  await loadData()
  await refreshTechnicienData()
  await loadEvaluations()
  // ✅ Rafraîchir toutes les 15 secondes pour être plus réactif
  refreshInterval = setInterval(() => {
    refreshTechnicienData()
  }, 15000)
})

onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval)
})
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style> 