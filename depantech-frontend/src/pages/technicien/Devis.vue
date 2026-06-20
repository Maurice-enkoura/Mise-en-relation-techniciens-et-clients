<template>
  <DashboardLayout pageTitle="Mes devis" :menuItems="menuItems">
    <p class="text-gray-500 mb-6">Consultez l'état de vos devis envoyés</p>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Total</p>
          <p class="text-xl font-bold text-gray-800">{{ devisList.length }}</p>
        </div>
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
          <i class="fas fa-file-invoice"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">En attente</p>
          <p class="text-xl font-bold text-yellow-600">{{ devisList.filter(d => d.statut === 'en_attente').length }}</p>
        </div>
        <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600">
          <i class="fas fa-clock"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Acceptés</p>
          <p class="text-xl font-bold text-green-600">{{ devisList.filter(d => d.statut === 'accepte').length }}</p>
        </div>
        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
          <i class="fas fa-check-circle"></i>
        </div>
      </div>
    </div>

    <!-- Liste des devis -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-list mr-2"></i>
          {{ devisList.length }} devis
        </span>
        <span class="text-xs text-gray-400">
          <i class="fas fa-sort-amount-down mr-1"></i>
          Triés par date
        </span>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="devisList.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-file-invoice-dollar"></i>
        </div>
        <p class="text-gray-500">Aucun devis envoyé</p>
        <p class="text-sm text-gray-400">Consultez les demandes disponibles et envoyez des devis</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="d in devisList" :key="d.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <!-- Partie gauche -->
            <div class="flex-1">
              <!-- Ligne : Photo + Nom + Note (comme le client) -->
              <div class="flex items-center gap-4 mb-3">
                <div class="w-12 h-12 rounded-full overflow-hidden bg-blue-100 flex-shrink-0 border-2 border-gray-200">
                  <img 
                    v-if="d.technicien_photo" 
                    :src="getPhotoUrl(d.technicien_photo)" 
                    :alt="d.technicien_nom"
                    class="w-full h-full object-cover"
                    @error="(e) => e.target.style.display = 'none'"
                  />
                  <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-lg">
                    {{ d.technicien_nom?.charAt(0) || 'T' }}
                  </div>
                </div>
                <div>
                  <p class="font-semibold text-gray-800">{{ d.technicien_nom || 'Vous' }}</p>
                  <div class="flex items-center gap-1 text-sm">
                    <span class="flex items-center gap-0.5 text-yellow-400">
                      <i class="fas fa-star"></i>
                      <span class="text-gray-700 font-medium ml-1">{{ d.moyenne_note || 0 }}</span>
                    </span>
                    <span class="text-gray-400 text-xs">({{ d.nombre_avis || 0 }} avis)</span>
                  </div>
                </div>
              </div>

              <!-- Détails du devis -->
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                <span class="font-semibold text-blue-600">{{ d.montant }} FCFA</span>
                <span class="text-gray-300">|</span>
                <span>
                  <i class="fas fa-clock mr-1"></i>
                  {{ d.delai_jours }} jour(s)
                </span>
                <span class="text-gray-300">|</span>
                <span class="text-gray-400">
                  <i class="far fa-calendar-alt mr-1"></i>
                  {{ new Date(d.created_at).toLocaleDateString('fr-FR') }}
                </span>
              </div>

              <!-- Date/Heure de visite -->
              <div v-if="d.date_visite" class="text-sm text-gray-500 mt-1">
                <i class="fas fa-calendar-day mr-1"></i>
                Visite prévue le {{ new Date(d.date_visite).toLocaleDateString('fr-FR') }}
                <span v-if="d.heure_visite"> à {{ d.heure_visite.substring(0,5) }}</span>
              </div>

              <!-- Commentaire -->
              <p v-if="d.commentaire" class="text-xs text-gray-500 mt-1 italic">
                <i class="fas fa-comment mr-1"></i>
                "{{ d.commentaire }}"
              </p>

              <!-- Demande liée -->
              <p class="text-xs text-gray-400 mt-2">
                <i class="fas fa-tag mr-1"></i>
                Demande : <span class="font-medium text-gray-600">{{ d.demande_titre || 'Sans titre' }}</span>
              </p>
              <p class="text-xs text-gray-400">
                <i class="fas fa-user mr-1"></i>
                Client : <span class="font-medium text-gray-600">{{ d.client_nom || 'Anonyme' }}</span>
              </p>
            </div>

            <!-- Partie droite : Statut -->
            <div class="flex flex-col items-end gap-2 min-w-[100px]">
              <span class="px-3 py-1 text-xs font-medium rounded-full" :class="{
                'bg-yellow-100 text-yellow-700': d.statut === 'en_attente',
                'bg-green-100 text-green-700': d.statut === 'accepte',
                'bg-red-100 text-red-700': d.statut === 'refuse'
              }">
                <i v-if="d.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                <i v-else-if="d.statut === 'accepte'" class="fas fa-check mr-1"></i>
                <i v-else class="fas fa-times mr-1"></i>
                {{ d.statut }}
              </span>

              <!-- Indicateur si accepté -->
              <span v-if="d.statut === 'accepte'" class="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-sm font-medium">
                <i class="fas fa-check-circle mr-1"></i> Accepté
              </span>
              <span v-if="d.statut === 'refuse'" class="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-sm font-medium">
                <i class="fas fa-times-circle mr-1"></i> Refusé
              </span>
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
import api from '../../api/axios'

const menuItems = [
  { path: '/technicien', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/technicien/demandes', label: 'Demandes disponibles', icon: 'fa-clipboard-list' },
  { path: '/technicien/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/technicien/interventions', label: 'Interventions', icon: 'fa-tools' },
  { path: '/technicien/profil', label: 'Mon profil', icon: 'fa-user' },
]

const devisList = ref([])
const loading = ref(false)

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadDevis = async () => {
  loading.value = true
  try {
    const res = await api.get('/technicien/devis', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    devisList.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(loadDevis)
</script>