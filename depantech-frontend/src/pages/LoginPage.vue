<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Partie gauche - Formulaire -->
    <div class="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div class="max-w-md w-full">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="flex items-center justify-center gap-3 mb-4">
            <div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <i class="fas fa-tools text-white text-xl"></i>
            </div>
            <span class="text-2xl font-bold text-gray-900">DepanTech</span>
          </div>
          <h2 class="text-2xl font-bold text-gray-900">Bienvenue</h2>
          <p class="text-gray-500 mt-1">Connectez-vous à votre compte</p>
        </div>

        <!-- Formulaire -->
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1.5">
              <i class="fas fa-envelope text-blue-600 mr-2"></i>
              Email
            </label>
            <input
              type="email"
              v-model="form.email"
              class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all"
              placeholder="exemple@email.com"
              required
            />
          </div>

          <div>
            <div class="flex justify-between items-center mb-1.5">
              <label class="block text-sm font-semibold text-gray-700">
                <i class="fas fa-lock text-blue-600 mr-2"></i>
                Mot de passe
              </label>
              <a href="#" class="text-sm text-blue-600 hover:text-blue-700 font-medium">Mot de passe oublié ?</a>
            </div>
            <div class="relative">
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="form.password"
                class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all pr-12"
                placeholder="••••••••"
                required
              />
              <button type="button" @click="showPassword = !showPassword" class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              Se souvenir de moi
            </label>
          </div>

          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
            <i class="fas fa-exclamation-circle mt-0.5"></i>
            <span>{{ error }}</span>
          </div>

          <button
            type="submit"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-center gap-2"
            :disabled="loading"
          >
            <i v-if="loading" class="fas fa-spinner fa-spin"></i>
            {{ loading ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>

        <p class="text-center text-sm text-gray-600 mt-6">
          Pas encore de compte ?
          <router-link to="/register" class="text-blue-600 hover:text-blue-700 font-semibold">
            S'inscrire
          </router-link>
        </p>

        <!-- Comptes de test -->
        <div class="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl">
          <p class="text-xs text-gray-400 text-center font-medium mb-2"> Comptes de test</p>
          <div class="grid grid-cols-3 gap-2 text-[10px]">
            <div class="text-center p-1.5 bg-white rounded-lg border border-gray-100">
              <p class="font-semibold text-gray-700">Admin</p>
              <p class="text-gray-400">admin@...</p>
              <p class="text-gray-400">admin123</p>
            </div>
            <div class="text-center p-1.5 bg-white rounded-lg border border-gray-100">
              <p class="font-semibold text-gray-700">Client</p>
              <p class="text-gray-400">client@...</p>
              <p class="text-gray-400">client123</p>
            </div>
            <div class="text-center p-1.5 bg-white rounded-lg border border-gray-100">
              <p class="font-semibold text-gray-700">Technicien</p>
              <p class="text-gray-400">technicien@...</p>
              <p class="text-gray-400">tech123</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Partie droite - Statistiques dynamiques -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 items-center justify-center p-12 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div class="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      
      <div class="relative z-10 text-center text-white max-w-md w-full">
        <div class="mb-8">
          <div class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-tools text-4xl"></i>
          </div>
          <h2 class="text-3xl font-bold">DepanTech</h2>
          <p class="text-blue-200 mt-2">Plateforme de dépannage</p>
        </div>

        <!-- Statistiques -->
        <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-white"> Statistiques</h3>
            <button 
              @click="loadStats" 
              class="text-xs bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg transition-all flex items-center gap-1"
              :disabled="loadingStats"
            >
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': loadingStats }"></i>
              Actualiser
            </button>
          </div>
          
          <div v-if="loadingStats && !statsLoaded" class="py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-white/30 border-t-white"></div>
            <p class="text-blue-200 text-sm mt-2">Chargement...</p>
          </div>

          <div v-else class="grid grid-cols-2 gap-4">
            <div class="bg-white/10 rounded-xl p-4 text-center hover:bg-white/20 transition-all">
              <p class="text-2xl font-bold text-white">{{ stats.demandes_total || 0 }}</p>
              <p class="text-xs text-blue-200">Demandes</p>
            </div>
            <div class="bg-white/10 rounded-xl p-4 text-center hover:bg-white/20 transition-all">
              <p class="text-2xl font-bold text-white">{{ stats.techniciens_actifs || 0 }}</p>
              <p class="text-xs text-blue-200">Techniciens</p>
            </div>
            <div class="bg-white/10 rounded-xl p-4 text-center hover:bg-white/20 transition-all">
              <p class="text-2xl font-bold text-white">{{ stats.interventions_terminees || 0 }}</p>
              <p class="text-xs text-blue-200">Interventions</p>
            </div>
            <div class="bg-white/10 rounded-xl p-4 text-center hover:bg-white/20 transition-all">
              <p class="text-2xl font-bold text-white">{{ stats.clients || 0 }}</p>
              <p class="text-xs text-blue-200">Clients</p>
            </div>
          </div>
          
          <div class="mt-4 pt-4 border-t border-white/10 text-xs text-blue-200 flex justify-between">
            <span>🟢 Plateforme active</span>
            <span>Dernière mise à jour : {{ lastUpdate }}</span>
          </div>
        </div>

        <div class="mt-6 text-sm text-blue-200">
          <i class="fas fa-shield-alt mr-1"></i> Données en temps réel
        </div>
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

const form = ref({ email: '', password: '' })
const error = ref('')
const loading = ref(false)
const showPassword = ref(false)

// Statistiques
const stats = ref({})
const loadingStats = ref(false)
const statsLoaded = ref(false)
const lastUpdate = ref('')

const loadStats = async () => {
  loadingStats.value = true
  try {
    const res = await api.get('/admin/stats')
    stats.value = res.data.data || {}
    statsLoaded.value = true
    lastUpdate.value = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  } catch (e) {
    console.error('Erreur chargement stats:', e)
  } finally {
    loadingStats.value = false
  }
}

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  const result = await authStore.login(form.value.email, form.value.password)
  loading.value = false

  if (result.success) {
    const role = authStore.user?.role
    if (role === 'admin') {
      router.push('/admin')
    } else if (role === 'technicien') {
      router.push('/technicien')
    } else {
      router.push('/client')
    }
  } else {
    error.value = result.message
  }
}

onMounted(() => {
  loadStats()
})
</script>