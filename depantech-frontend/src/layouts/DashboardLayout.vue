<template>
  <div class="flex h-screen bg-gray-50">
    <!-- Sidebar -->
    <aside class="w-64 bg-gradient-to-b from-blue-700 to-blue-800 flex flex-col shadow-xl flex-shrink-0 h-screen sticky top-0">
      <!-- Logo -->
      <div class="p-6 border-b border-blue-600/30 flex-shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white text-xl backdrop-blur-sm">
            <i class="fas fa-tools"></i>
          </div>
          <h1 class="text-2xl font-bold text-white">DepanTech</h1>
        </div>
        <p class="text-blue-300 text-xs mt-1 ml-14">Plateforme de dépannage</p>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <router-link
          v-for="item in computedMenuItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-4 py-3 rounded-xl text-blue-200 hover:bg-white/10 hover:text-white transition-all duration-200 group"
          active-class="bg-white/20 text-white font-medium shadow-lg"
        >
          <i :class="['fas', item.icon, 'text-lg w-6 text-center group-hover:scale-110 transition-transform']"></i>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- Footer Sidebar -->
      <div class="p-4 border-t border-blue-600/30 flex-shrink-0">
        <div class="bg-white/10 rounded-xl p-3 mb-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
              <img 
                v-if="userPhoto" 
                :src="userPhoto" 
                :alt="user?.nom"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <span v-else>{{ user?.nom?.charAt(0) || 'U' }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-white text-sm font-medium truncate">{{ user?.nom }}</p>
              <p class="text-blue-300 text-xs truncate">
                <i class="fas fa-user-tag mr-1"></i>
                {{ roleLabel }}
              </p>
            </div>
          </div>
        </div>
        <button @click="logout" class="flex items-center gap-3 text-blue-300 hover:text-white hover:bg-white/10 transition-all w-full px-4 py-2 rounded-xl">
          <i class="fas fa-sign-out-alt text-lg w-6 text-center"></i>
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <header class="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm flex-shrink-0">
        <div>
          <h2 class="text-xl font-semibold text-gray-800">{{ pageTitle }}</h2>
          <p class="text-sm text-gray-400 hidden md:block">{{ roleSubtitle }}</p>
        </div>
        <div class="flex items-center gap-4">
          <button v-if="isClient" class="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <i class="fas fa-bell text-xl"></i>
          </button>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-600 hidden sm:block">{{ user?.nom }}</span>
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md flex-shrink-0 overflow-hidden">
              <img 
                v-if="userPhoto" 
                :src="userPhoto" 
                :alt="user?.nom"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <span v-else>{{ user?.nom?.charAt(0) || 'U' }}</span>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto p-8 bg-gray-50">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const user = computed(() => authStore.user)

// ============ RÔLE ============
const isClient = computed(() => user.value?.role === 'client')
const isTechnicien = computed(() => user.value?.role === 'technicien')
const isAdmin = computed(() => user.value?.role === 'admin')

const roleLabel = computed(() => {
  const roles = { client: 'Client', technicien: 'Technicien', admin: 'Administrateur' }
  return roles[user.value?.role] || 'Utilisateur'
})

const roleSubtitle = computed(() => {
  if (isClient.value) return 'Gérez vos demandes et devis'
  if (isTechnicien.value) return 'Consultez les demandes et gérez vos interventions'
  if (isAdmin.value) return 'Supervision de la plateforme'
  return 'Bienvenue sur votre espace'
})

// ============ PHOTO ============
const userPhoto = computed(() => {
  if (!user.value?.photo_url) return null
  const url = user.value.photo_url
  if (url.startsWith('http')) return url
  const baseUrl = 'http://localhost:5000'
  if (url.startsWith('uploads/')) return `${baseUrl}/${url}`
  if (url.startsWith('/')) return `${baseUrl}${url}`
  return `${baseUrl}/${url}`
})

// ============ PROPS ============
const props = defineProps({
  pageTitle: { type: String, default: 'Dashboard' }
  // On supprime menuItems des props
})

// ============ MENU DYNAMIQUE ============
const computedMenuItems = computed(() => {
  if (isAdmin.value) {
    return [
      { path: '/admin', label: 'Tableau de bord', icon: 'fa-chart-pie' },
      { path: '/admin/techniciens', label: 'Techniciens', icon: 'fa-user-cog' },
      { path: '/admin/demandes', label: 'Demandes', icon: 'fa-clipboard-list' },
      { path: '/admin/categories', label: 'Catégories', icon: 'fa-tags' },
      { path: '/admin/banners', label: 'Bannières', icon: 'fa-images' },
      { path: '/admin/users', label: 'Utilisateurs', icon: 'fa-users' },
    ]
  }
  if (isTechnicien.value) {
    return [
      { path: '/technicien', label: 'Tableau de bord', icon: 'fa-chart-pie' },
      { path: '/technicien/demandes', label: 'Demandes disponibles', icon: 'fa-clipboard-list' },
      { path: '/technicien/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
      { path: '/technicien/interventions', label: 'Interventions', icon: 'fa-tools' },
      { path: '/technicien/profil', label: 'Mon profil', icon: 'fa-user' },
    ]
  }
  // Client par défaut
  return [
    { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
    { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
    { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
    { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
    { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
  ]
})

// ============ NOTIFICATIONS ============
const notificationCount = ref(0)

// ============ LOGOUT ============
const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
aside nav::-webkit-scrollbar {
  width: 4px;
}
aside nav::-webkit-scrollbar-track {
  background: transparent;
}
aside nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
}
</style>