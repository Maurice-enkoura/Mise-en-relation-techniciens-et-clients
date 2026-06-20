<template>
  <DashboardLayout pageTitle="Nouvelle bannière" :menuItems="menuItems">
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-3xl mx-auto">
      <form @submit.prevent="submitForm" enctype="multipart/form-data">
        <div class="space-y-4">
          <!-- Titre -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
            <input type="text" v-model="form.title" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea v-model="form.description" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
          </div>

          <!-- Image -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Image * (JPEG, PNG, WEBP, GIF, max 5 Mo)</label>
            <input type="file" @change="handleFileChange" accept="image/*" class="w-full" />
            <div v-if="form.imagePreview" class="mt-2">
              <img :src="form.imagePreview" class="w-48 h-32 object-cover rounded-lg border border-gray-300" />
            </div>
          </div>

          <!-- Lien -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Lien (URL)</label>
            <input type="url" v-model="form.link" placeholder="https://exemple.com" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>

          <!-- Position -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Position</label>
            <select v-model="form.position" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
              <option value="hero">Hero (Grande bannière)</option>
              <option value="sidebar">Sidebar (Latérale)</option>
              <option value="footer">Footer (Bas de page)</option>
              <option value="popup">Popup (Fenêtre modale)</option>
            </select>
          </div>

          <!-- Planification -->
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Date de publication</label>
              <input type="datetime-local" v-model="form.scheduled_publish_at" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              <p class="text-xs text-gray-400 mt-1">Par défaut : maintenant. Laissez vide pour une publication immédiate</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Date d'expiration</label>
              <input type="datetime-local" v-model="form.scheduled_expire_at" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              <p class="text-xs text-gray-400 mt-1">Laissez vide pour une durée illimitée</p>
            </div>
          </div>

          <!-- Ordre et statut -->
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Ordre d'affichage</label>
              <input type="number" v-model.number="form.order_index" min="0" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Statut</label>
              <select v-model="form.is_active" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div v-if="formError" class="mt-4 text-red-600 text-sm">
          <i class="fas fa-exclamation-circle mr-1"></i> {{ formError }}
        </div>

        <div class="flex gap-3 mt-6 pt-4 border-t border-gray-200">
          <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all" :disabled="submitting">
            <i v-if="submitting" class="fas fa-spinner fa-spin mr-2"></i>
            {{ submitting ? 'Enregistrement...' : 'Créer la bannière' }}
          </button>
          <router-link to="/admin/banners" class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-all text-center">
            Annuler
          </router-link>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js'
import api from '../../api/axios'

const router = useRouter()
const menuItems = adminMenuItems

const submitting = ref(false)
const formError = ref('')

// Fonction pour formater la date/heure actuelle au format datetime-local
const getCurrentDateTime = () => {
  const now = new Date()
  // Ajuster pour le fuseau horaire local
  const offset = now.getTimezoneOffset()
  const localDate = new Date(now.getTime() - offset * 60000)
  return localDate.toISOString().slice(0, 16)
}

const form = ref({
  title: '',
  description: '',
  image: null,
  imagePreview: null,
  link: '',
  position: 'hero',
  is_active: true,
  order_index: 0,
  scheduled_publish_at: getCurrentDateTime(), // ✅ Par défaut : maintenant
  scheduled_expire_at: ''
})

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      formError.value = 'Format non supporté. Utilisez JPEG, PNG, WEBP ou GIF.'
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      formError.value = 'L\'image ne doit pas dépasser 5 Mo.'
      return
    }
    form.value.image = file
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.imagePreview = e.target.result
    }
    reader.readAsDataURL(file)
    formError.value = ''
  }
}

const submitForm = async () => {
  formError.value = ''
  if (!form.value.title.trim()) {
    formError.value = 'Le titre est requis'
    return
  }
  if (!form.value.image) {
    formError.value = 'L\'image est requise'
    return
  }

  submitting.value = true
  try {
    const formData = new FormData()
    formData.append('title', form.value.title.trim())
    formData.append('description', form.value.description || '')
    formData.append('link', form.value.link || '')
    formData.append('position', form.value.position)
    formData.append('is_active', form.value.is_active ? 'true' : 'false')
    formData.append('order_index', String(form.value.order_index || 0))
    formData.append('scheduled_publish_at', form.value.scheduled_publish_at || '')
    formData.append('scheduled_expire_at', form.value.scheduled_expire_at || '')
    formData.append('image', form.value.image)

    const token = localStorage.getItem('token')
    const res = await api.post('/admin/banners', formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
    })

    if (res.data.success) {
      router.push('/admin/banners')
    }
  } catch (e) {
    formError.value = e.response?.data?.message || 'Erreur lors de l\'enregistrement'
  } finally {
    submitting.value = false
  }
}

// Optionnel : mettre à jour la date par défaut au montage si besoin
onMounted(() => {
  // La date est déjà initialisée dans la déclaration de form
})
</script>