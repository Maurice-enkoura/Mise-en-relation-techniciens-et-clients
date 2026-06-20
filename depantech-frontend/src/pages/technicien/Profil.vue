<template>
  <DashboardLayout pageTitle="Mon profil" :menuItems="menuItems">
    <p class="text-gray-500 mb-6">Gérez vos informations personnelles</p>

    <div class="grid md:grid-cols-3 gap-6">
      <!-- Colonne gauche : Photo et infos -->
      <div class="md:col-span-1">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
          <div class="relative w-32 h-32 mx-auto mb-4">
            <div class="w-32 h-32 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center text-5xl text-blue-600 font-bold border-4 border-blue-200">
              <img 
                v-if="photoPreview || photoUrl" 
                :src="photoPreview || photoUrl" 
                alt="Photo de profil"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <span v-else>{{ user?.nom?.charAt(0) || 'U' }}</span>
            </div>
            <label class="absolute bottom-1 right-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full w-10 h-10 flex items-center justify-center cursor-pointer shadow-lg transition-all hover:scale-110">
              <i class="fas fa-camera text-sm"></i>
              <input 
                type="file" 
                @change="handlePhotoChange" 
                accept="image/png, image/jpeg, image/webp, image/gif"
                class="hidden"
                ref="photoInput"
              />
            </label>
          </div>

          <h3 class="text-xl font-bold text-gray-800">{{ user?.nom }}</h3>
          <p class="text-gray-500 text-sm">
            <i class="fas fa-user-tag mr-1"></i> {{ user?.role }}
          </p>
          <div class="mt-4 pt-4 border-t border-gray-200 space-y-1 text-sm text-gray-600">
            <p><i class="fas fa-tag mr-2 text-gray-400"></i>{{ user?.specialite || 'Non renseignée' }}</p>
            <p><i class="fas fa-envelope mr-2 text-gray-400"></i>{{ user?.email }}</p>
            <p><i class="fas fa-phone mr-2 text-gray-400"></i>{{ user?.telephone || 'Non renseigné' }}</p>
            <p><i class="fas fa-star mr-2 text-gray-400"></i>{{ user?.moyenne_note || 0 }}/5 ({{ user?.nombre_avis || 0 }} avis)</p>
          </div>
        </div>
      </div>

      <!-- Colonne droite : Formulaire + Avis -->
      <div class="md:col-span-2 space-y-6">
        <!-- Formulaire -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            <i class="fas fa-edit mr-2 text-blue-600"></i> Informations personnelles
          </h3>

          <form @submit.prevent="updateProfil" enctype="multipart/form-data">
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                <input type="text" v-model="profil.nom" class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50" disabled />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" v-model="profil.email" class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50" disabled />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input type="tel" v-model="profil.telephone" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Spécialité</label>
                <select v-model="profil.specialite" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white">
                  <option value="">Sélectionnez une spécialité</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Rayon (km)</label>
                <input type="number" v-model="profil.rayon_intervention_km" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" min="1" max="100" />
              </div>
            </div>

            <div class="mt-4 pt-4 border-t border-gray-200">
              <h4 class="text-sm font-medium text-gray-700 mb-3">Changer le mot de passe</h4>
              <div class="grid md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                  <input type="password" v-model="password.newPassword" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Nouveau mot de passe" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Confirmer</label>
                  <input type="password" v-model="password.confirmPassword" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Confirmer" />
                </div>
              </div>
            </div>

            <div class="flex gap-3 mt-4">
              <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all flex items-center gap-2" :disabled="updating">
                <i v-if="updating" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-save"></i>
                {{ updating ? 'En cours...' : 'Mettre à jour' }}
              </button>
              <button type="button" @click="resetForm" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg transition-all">
                <i class="fas fa-undo mr-2"></i> Réinitialiser
              </button>
            </div>

            <div v-if="updateMessage" class="mt-4 p-3 rounded-lg text-sm" :class="updateMessageType === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'">
              <i :class="updateMessageType === 'success' ? 'fas fa-check-circle mr-2' : 'fas fa-exclamation-circle mr-2'"></i>
              {{ updateMessage }}
            </div>
          </form>
        </div>

        <!-- ============ MES AVIS ============ -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold text-gray-800">
              <i class="fas fa-star text-yellow-400 mr-2"></i>
              Mes avis récents
            </h3>
            <span class="text-sm text-gray-500">{{ user?.nombre_avis || 0 }} avis</span>
          </div>

          <div v-if="loadingEvaluations" class="text-center py-4">
            <div class="inline-block animate-spin rounded-full h-6 w-6 border-4 border-blue-600 border-t-transparent"></div>
            <p class="text-gray-500 text-sm mt-1">Chargement des avis...</p>
          </div>

          <div v-else-if="evaluations.length === 0" class="text-center py-8 text-gray-500">
            <i class="fas fa-inbox text-3xl text-gray-300 mb-2 block"></i>
            Aucun avis reçu pour le moment.
          </div>

          <div v-else class="space-y-4 max-h-80 overflow-y-auto">
            <div v-for="evalItem in evaluations" :key="evalItem.id" class="border-b border-gray-100 pb-4 last:border-0">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                  <img v-if="evalItem.client_photo" :src="evalItem.client_photo" alt="client" class="w-full h-full object-cover">
                  <span v-else class="w-full h-full flex items-center justify-center text-gray-600 font-bold text-lg">{{ evalItem.client_nom?.charAt(0) || 'C' }}</span>
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <p class="font-medium text-gray-800">{{ evalItem.client_nom }}</p>
                    <span class="text-xs text-gray-400">{{ new Date(evalItem.created_at).toLocaleDateString('fr-FR') }}</span>
                  </div>
                  <div class="flex items-center gap-1 text-yellow-400 text-sm">
                    <i v-for="n in 5" :key="n" :class="n <= evalItem.note ? 'fas fa-star' : 'far fa-star'"></i>
                    <span class="text-gray-600 text-xs ml-1">{{ evalItem.note }}/5</span>
                  </div>
                  <p v-if="evalItem.commentaire" class="text-sm text-gray-600 italic mt-1">"{{ evalItem.commentaire }}"</p>
                </div>
              </div>
            </div>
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
  { path: '/technicien', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/technicien/demandes', label: 'Demandes disponibles', icon: 'fa-clipboard-list' },
  { path: '/technicien/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/technicien/interventions', label: 'Interventions', icon: 'fa-tools' },
  { path: '/technicien/profil', label: 'Mon profil', icon: 'fa-user' },
]

// === CATÉGORIES ===
const categories = ref([])

// === PROFIL ===
const profil = ref({
  nom: '',
  email: '',
  telephone: '',
  specialite: '',
  rayon_intervention_km: 10,
})

const password = ref({
  newPassword: '',
  confirmPassword: '',
})

const photoFile = ref(null)
const photoPreview = ref(null)
const updateMessage = ref('')
const updateMessageType = ref('')
const updating = ref(false)
const photoInput = ref(null) // référence à l'input file

// === PHOTO URL ===
const photoUrl = computed(() => {
  if (!user.value?.photo_url) return null
  const url = user.value.photo_url
  if (url.startsWith('http')) return url
  const baseUrl = 'http://localhost:5000'
  if (url.startsWith('uploads/')) return `${baseUrl}/${url}`
  if (url.startsWith('/')) return `${baseUrl}${url}`
  return `${baseUrl}/${url}`
})

// === ÉVALUATIONS ===
const evaluations = ref([])
const loadingEvaluations = ref(false)

// ============ CHARGER LES CATÉGORIES ============
const loadCategories = async () => {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.data || []
  } catch (e) {
    console.error('Erreur chargement catégories:', e)
  }
}

// ============ CHARGER LES ÉVALUATIONS ============
const loadEvaluations = async () => {
  if (!user.value?.id) return
  loadingEvaluations.value = true
  try {
    const res = await api.get(`/techniciens/${user.value.id}/evaluations`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    evaluations.value = res.data.data || []
  } catch (e) {
    console.error('Erreur chargement évaluations:', e)
  } finally {
    loadingEvaluations.value = false
  }
}

// ============ GESTION DE LA PHOTO AVEC VALIDATION ============
const handlePhotoChange = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // ✅ Validation du type MIME
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    updateMessage.value = '❌ Veuillez sélectionner une image (JPEG, PNG, WEBP, GIF)'
    updateMessageType.value = 'error'
    // Réinitialiser l'input
    if (photoInput.value) photoInput.value.value = ''
    return
  }

  // ✅ Validation de la taille (max 2 Mo)
  if (file.size > 2 * 1024 * 1024) {
    updateMessage.value = '❌ L\'image ne doit pas dépasser 2 Mo'
    updateMessageType.value = 'error'
    if (photoInput.value) photoInput.value.value = ''
    return
  }

  // Si tout est valide, on stocke et on prévisualise
  photoFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    photoPreview.value = e.target.result
  }
  reader.readAsDataURL(file)
  // Effacer les messages d'erreur précédents
  updateMessage.value = ''
}

// ============ RÉINITIALISER LE FORMULAIRE ============
const resetForm = () => {
  if (user.value) {
    profil.value = {
      nom: user.value.nom || '',
      email: user.value.email || '',
      telephone: user.value.telephone || '',
      specialite: user.value.specialite || '',
      rayon_intervention_km: user.value.rayon_intervention_km || 10,
    }
  }
  password.value.newPassword = ''
  password.value.confirmPassword = ''
  photoFile.value = null
  photoPreview.value = null
  if (photoInput.value) photoInput.value.value = ''
  updateMessage.value = ''
}

// ============ METTRE À JOUR LE PROFIL ============
const updateProfil = async () => {
  // Validation du mot de passe
  if (password.value.newPassword && password.value.newPassword !== password.value.confirmPassword) {
    updateMessage.value = 'Les mots de passe ne correspondent pas'
    updateMessageType.value = 'error'
    return
  }

  // Vérifier qu'il y a au moins un champ modifié (optionnel)
  // ...

  updating.value = true
  updateMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('telephone', profil.value.telephone || '')
    formData.append('specialite', profil.value.specialite || '')
    formData.append('rayon_intervention_km', String(profil.value.rayon_intervention_km || 10))

    if (password.value.newPassword) {
      formData.append('password', password.value.newPassword)
    }

    if (photoFile.value) {
      formData.append('photo', photoFile.value)
    }

    const token = localStorage.getItem('token')
    const response = await api.put('/auth/me', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.success) {
      const updatedUser = response.data.data
      authStore.user = { ...authStore.user, ...updatedUser }
      localStorage.setItem('user', JSON.stringify(authStore.user))

      updateMessage.value = '✅ Profil mis à jour avec succès !'
      updateMessageType.value = 'success'

      // Réinitialiser les champs de mot de passe et photo
      password.value.newPassword = ''
      password.value.confirmPassword = ''
      photoFile.value = null
      photoPreview.value = null
      if (photoInput.value) photoInput.value.value = ''

      setTimeout(() => { updateMessage.value = '' }, 3000)
    }
  } catch (error) {
    console.error('❌ ERREUR:', error)
    const msg = error.response?.data?.message || error.message || 'Erreur lors de la mise à jour'
    updateMessage.value = msg
    updateMessageType.value = 'error'
    // Réinitialiser l'input photo en cas d'erreur pour permettre un nouvel essai
    if (photoInput.value) photoInput.value.value = ''
  } finally {
    updating.value = false
  }
}

// ============ LIFECYCLE ============
onMounted(async () => {
  await loadCategories()
  if (user.value) {
    profil.value = {
      nom: user.value.nom || '',
      email: user.value.email || '',
      telephone: user.value.telephone || '',
      specialite: user.value.specialite || '',
      rayon_intervention_km: user.value.rayon_intervention_km || 10,
    }
  }
  await loadEvaluations()
})
</script>