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
                accept="image/*"
                class="hidden"
              />
            </label>
          </div>

          <h3 class="text-xl font-bold text-gray-800">{{ user?.nom }}</h3>
          <p class="text-gray-500 text-sm">
            <i class="fas fa-user-tag mr-1"></i> {{ user?.role }}
          </p>
          <div class="mt-4 pt-4 border-t border-gray-200 space-y-1 text-sm text-gray-600">
            <p><i class="fas fa-envelope mr-2 text-gray-400"></i>{{ user?.email }}</p>
            <p><i class="fas fa-phone mr-2 text-gray-400"></i>{{ user?.telephone || 'Non renseigné' }}</p>
          </div>
        </div>
      </div>

      <!-- Colonne droite : Formulaire -->
      <div class="md:col-span-2">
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
              <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all flex items-center gap-2">
                <i class="fas fa-save"></i> Mettre à jour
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

const profil = ref({
  nom: '',
  email: '',
  telephone: '',
})

const password = ref({
  newPassword: '',
  confirmPassword: '',
})

const photoFile = ref(null)
const photoPreview = ref(null)
const updateMessage = ref('')
const updateMessageType = ref('')

const photoUrl = computed(() => {
  if (!user.value?.photo_url) return null
  const url = user.value.photo_url
  if (url.startsWith('http')) return url
  const baseUrl = 'http://localhost:5000'
  if (url.startsWith('uploads/')) return `${baseUrl}/${url}`
  if (url.startsWith('/')) return `${baseUrl}${url}`
  return `${baseUrl}/${url}`
})

const handlePhotoChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    photoFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      photoPreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const resetForm = () => {
  if (user.value) {
    profil.value = {
      nom: user.value.nom || '',
      email: user.value.email || '',
      telephone: user.value.telephone || '',
    }
  }
  password.value.newPassword = ''
  password.value.confirmPassword = ''
  photoFile.value = null
  photoPreview.value = null
  updateMessage.value = ''
}

const updateProfil = async () => {
  if (password.value.newPassword && password.value.newPassword !== password.value.confirmPassword) {
    updateMessage.value = 'Les mots de passe ne correspondent pas'
    updateMessageType.value = 'error'
    return
  }

  try {
    const formData = new FormData()
    formData.append('telephone', profil.value.telephone)
    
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
      
      updateMessage.value = 'Profil mis à jour avec succès !'
      updateMessageType.value = 'success'
      
      password.value.newPassword = ''
      password.value.confirmPassword = ''
      photoFile.value = null
      photoPreview.value = null
      
      setTimeout(() => { updateMessage.value = '' }, 3000)
    }
  } catch (error) {
    updateMessage.value = error.response?.data?.message || 'Erreur lors de la mise à jour'
    updateMessageType.value = 'error'
  }
}

onMounted(() => {
  if (user.value) {
    profil.value = {
      nom: user.value.nom || '',
      email: user.value.email || '',
      telephone: user.value.telephone || '',
    }
  }
})
</script>