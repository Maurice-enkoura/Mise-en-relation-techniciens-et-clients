<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Partie gauche - Image/Branding -->
    <div class="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 items-center justify-center p-12 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div class="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      
      <div class="relative z-10 text-center text-white">
        <div class="mb-8">
          <div class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-tools text-4xl"></i>
          </div>
          <h2 class="text-3xl font-bold">Rejoignez DepanTech</h2>
          <p class="text-blue-200 mt-2">Créez votre compte en quelques secondes</p>
        </div>

        <div class="space-y-4 text-left">
          <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span class="text-sm font-bold">1</span>
            </div>
            <div>
              <p class="font-semibold">Créez votre compte</p>
              <p class="text-sm text-blue-200">Remplissez le formulaire</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span class="text-sm font-bold">2</span>
            </div>
            <div>
              <p class="font-semibold">Publiez votre besoin</p>
              <p class="text-sm text-blue-200">Décrivez votre panne</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span class="text-sm font-bold">3</span>
            </div>
            <div>
              <p class="font-semibold">Trouvez un technicien</p>
              <p class="text-sm text-blue-200">Recevez des devis et choisissez</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Partie droite - Formulaire -->
    <div class="w-full lg:w-3/5 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div class="max-w-lg w-full">
        <!-- Logo mobile -->
        <div class="lg:hidden text-center mb-8">
          <div class="flex items-center justify-center gap-3 mb-4">
            <div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <i class="fas fa-tools text-white text-xl"></i>
            </div>
            <span class="text-2xl font-bold text-gray-900">DepanTech</span>
          </div>
          <h2 class="text-2xl font-bold text-gray-900">Inscription</h2>
          <p class="text-gray-500 mt-1">Créez votre compte</p>
        </div>

        <div class="hidden lg:block mb-8">
          <h2 class="text-2xl font-bold text-gray-900">Créer votre compte</h2>
          <p class="text-gray-500 mt-1">Remplissez le formulaire ci-dessous</p>
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4" enctype="multipart/form-data">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1.5">
              <i class="fas fa-user text-blue-600 mr-2"></i>
              Nom complet
            </label>
            <input type="text" v-model="form.nom" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all" placeholder="Jean Dupont" required />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1.5">
              <i class="fas fa-envelope text-blue-600 mr-2"></i>
              Email
            </label>
            <input type="email" v-model="form.email" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all" placeholder="exemple@email.com" required />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1.5">
              <i class="fas fa-phone text-blue-600 mr-2"></i>
              Téléphone
            </label>
            <input type="tel" v-model="form.telephone" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all" placeholder="77 123 45 67" required />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1.5">
              <i class="fas fa-lock text-blue-600 mr-2"></i>
              Mot de passe
            </label>
            <div class="relative">
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="form.password"
                class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all pr-12"
                placeholder="Min 6 caractères"
                required
                minlength="6"
              />
              <button type="button" @click="showPassword = !showPassword" class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              <i class="fas fa-user-tag text-blue-600 mr-2"></i>
              Je suis
            </label>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all" :class="form.role === 'client' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'">
                <input type="radio" v-model="form.role" value="client" class="hidden" />
                <div class="w-8 h-8 rounded-full flex items-center justify-center" :class="form.role === 'client' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'">
                  <i class="fas fa-user"></i>
                </div>
                <span class="font-medium text-gray-700">Client</span>
              </label>
              <label class="flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all" :class="form.role === 'technicien' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'">
                <input type="radio" v-model="form.role" value="technicien" class="hidden" />
                <div class="w-8 h-8 rounded-full flex items-center justify-center" :class="form.role === 'technicien' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'">
                  <i class="fas fa-tools"></i>
                </div>
                <span class="font-medium text-gray-700">Technicien</span>
              </label>
            </div>
          </div>

          <!-- Champs supplémentaires pour technicien -->
          <div v-if="form.role === 'technicien'" class="space-y-4">
            <!-- Spécialité -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">
                <i class="fas fa-tag text-blue-600 mr-2"></i>
                Spécialité
              </label>
              <select v-model="form.specialite" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all" required>
                <option value="">Sélectionnez votre spécialité</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
              </select>
            </div>

            <!-- Photo de profil -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">
                <i class="fas fa-camera text-blue-600 mr-2"></i>
                Photo de profil
              </label>
              <input 
                type="file" 
                @change="handlePhotoChange" 
                accept="image/*"
                class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <!-- Rayon d'intervention -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">
                <i class="fas fa-map-pin text-blue-600 mr-2"></i>
                Rayon d'intervention (km)
              </label>
              <input 
                type="number" 
                v-model="form.rayon_intervention_km" 
                class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all"
                placeholder="10"
                min="1"
                max="100"
              />
            </div>

            <div class="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm flex items-start gap-2">
              <i class="fas fa-clock mt-0.5"></i>
              <div>
                <p class="font-medium">Compte en attente de validation</p>
                <p class="text-xs text-yellow-700">Un administrateur doit approuver votre compte avant de pouvoir répondre aux demandes.</p>
              </div>
            </div>
          </div>

          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
            <i class="fas fa-exclamation-circle mt-0.5"></i>
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-center gap-2" :disabled="loading">
            <i v-if="loading" class="fas fa-spinner fa-spin"></i>
            {{ loading ? 'Inscription...' : "Créer mon compte" }}
          </button>
        </form>

        <p class="text-center text-sm text-gray-600 mt-6">
          Déjà un compte ?
          <router-link to="/login" class="text-blue-600 hover:text-blue-700 font-semibold">
            Se connecter
          </router-link>
        </p>

        <p class="text-center text-xs text-gray-400 mt-4">
          En créant un compte, vous acceptez nos
          <a href="#" class="text-blue-600 hover:underline">Conditions d'utilisation</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api/axios'

const router = useRouter()
const authStore = useAuthStore()

const categories = ref([])
const photoFile = ref(null)

const form = ref({
  nom: '',
  email: '',
  telephone: '',
  password: '',
  role: 'client',
  specialite: '',
  rayon_intervention_km: 10,
})

const error = ref('')
const loading = ref(false)
const showPassword = ref(false)

// Charger les catégories
const loadCategories = async () => {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.data || []
  } catch (err) {
    console.error('Erreur chargement catégories:', err)
  }
}

// Gestion de la photo
const handlePhotoChange = (event) => {
  photoFile.value = event.target.files[0] || null
}

const handleRegister = async () => {
  error.value = ''
  loading.value = true

  try {
    const formData = new FormData()
    formData.append('nom', form.value.nom)
    formData.append('email', form.value.email)
    formData.append('telephone', form.value.telephone)
    formData.append('password', form.value.password)
    formData.append('role', form.value.role)
    
    if (form.value.role === 'technicien') {
      formData.append('specialite', form.value.specialite)
      formData.append('rayon_intervention_km', form.value.rayon_intervention_km)
      if (photoFile.value) {
        formData.append('photo', photoFile.value)
      }
    }

    const res = await api.post('/auth/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    const { token, data: user } = res.data
    
    authStore.token = token
    authStore.user = user
    authStore.isAuthenticated = true
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    
    if (user.role === 'technicien') {
      alert('Votre compte est en attente de validation par un administrateur.')
      router.push('/login')
    } else {
      router.push('/client')
    }
  } catch (err) {
    error.value = err.response?.data?.message || "Erreur d'inscription"
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCategories()
})
</script>