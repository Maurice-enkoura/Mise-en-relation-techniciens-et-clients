<template>
  <DashboardLayout pageTitle="Mes interventions" :menuItems="menuItems">
    <p class="text-gray-500 mb-6">Suivez vos interventions en cours et terminées</p>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Total</p>
          <p class="text-xl font-bold text-gray-800">{{ interventions.length }}</p>
        </div>
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
          <i class="fas fa-tools"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">En cours</p>
          <p class="text-xl font-bold text-blue-600">{{ interventions.filter(i => i.statut === 'en_cours').length }}</p>
        </div>
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
          <i class="fas fa-spinner"></i>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Terminées</p>
          <p class="text-xl font-bold text-green-600">{{ interventions.filter(i => i.statut === 'terminee').length }}</p>
        </div>
        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
          <i class="fas fa-check-circle"></i>
        </div>
      </div>
    </div>

    <!-- Liste -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="interventions.length === 0" class="text-center py-12">
        <div class="text-4xl mb-4 text-gray-300">
          <i class="fas fa-inbox"></i>
        </div>
        <p class="text-gray-500">Aucune intervention</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="item in interventions" :key="item.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
          <!-- En-tête -->
          <div class="flex justify-between items-start">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-medium text-gray-800">{{ item.demande_titre || 'Demande' }}</span>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                  'bg-yellow-100 text-yellow-700': item.statut === 'en_attente',
                  'bg-blue-100 text-blue-700': item.statut === 'en_cours',
                  'bg-green-100 text-green-700': item.statut === 'terminee'
                }">
                  <i v-if="item.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                  <i v-else-if="item.statut === 'en_cours'" class="fas fa-spinner fa-spin mr-1"></i>
                  <i v-else class="fas fa-check mr-1"></i>
                  {{ item.statut }}
                </span>
              </div>
              <p class="text-sm text-gray-600">{{ item.demande_description }}</p>
              <p class="text-xs text-gray-400 mt-1">
                <i class="far fa-calendar-alt mr-1"></i>
                {{ new Date(item.created_at).toLocaleDateString('fr-FR') }}
                <span v-if="item.date_debut" class="mx-2">•</span>
                <span v-if="item.date_debut">Début: {{ new Date(item.date_debut).toLocaleDateString('fr-FR') }}</span>
                <span v-if="item.date_fin" class="mx-2">•</span>
                <span v-if="item.date_fin">Fin: {{ new Date(item.date_fin).toLocaleDateString('fr-FR') }}</span>
              </p>
            </div>
            <div class="flex gap-2">
              <button v-if="item.statut === 'en_attente'" @click="updateStatut(item.id, 'en_cours')" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-play mr-1"></i> Démarrer
              </button>
              <button v-if="item.statut === 'en_cours'" @click="updateStatut(item.id, 'terminee')" class="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-check mr-1"></i> Terminer
              </button>
            </div>
          </div>

          <!-- ✅ Informations client (UNIQUEMENT visible si intervention acceptée) -->
          <div v-if="item.statut === 'en_attente' || item.statut === 'en_cours'" class="mt-3 pt-3 border-t border-gray-200">
            <div class="flex flex-wrap items-center gap-2 text-sm">
              <span class="font-medium text-gray-700">Client:</span>
              <span class="text-gray-800">{{ item.client_nom || 'Non renseigné' }}</span>
              <span class="text-gray-300">|</span>
              <a :href="'tel:' + item.client_telephone" class="text-blue-600 hover:underline">
                <i class="fas fa-phone mr-1"></i> {{ item.client_telephone || 'Non renseigné' }}
              </a>
            </div>
            <div class="flex flex-wrap items-center gap-2 mt-1">
              <span class="font-medium text-gray-700">Adresse:</span>
              <span class="text-gray-800 text-sm">{{ item.client_adresse || 'Non renseignée' }}</span>
              <a v-if="item.client_adresse"
                 :href="'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(item.client_adresse)"
                 target="_blank"
                 class="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded-lg transition-all">
                <i class="fas fa-map-marker-alt mr-1"></i> Ouvrir dans Maps
              </a>
              <a v-if="item.client_telephone"
                 :href="'https://wa.me/221' + item.client_telephone.replace(/[^0-9]/g, '')"
                 target="_blank"
                 class="bg-[#25D366] hover:bg-[#1da851] text-white text-xs px-3 py-1 rounded-lg transition-all">
                <i class="fab fa-whatsapp mr-1"></i> WhatsApp
              </a>
            </div>
            <div v-if="item.statut === 'en_cours'" class="mt-2">
              <button @click="notifierArrivee(item.id)" class="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-check-circle mr-1"></i> Je suis arrivé
              </button>
            </div>
          </div>

          <!-- ✅ Terminée -->
          <div v-if="item.statut === 'terminee'" class="mt-3 pt-3 border-t border-gray-200 text-sm text-green-600">
            <i class="fas fa-check-circle mr-1"></i> Intervention terminée le {{ new Date(item.date_fin).toLocaleDateString('fr-FR') }}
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

const interventions = ref([])
const loading = ref(false)

const loadInterventions = async () => {
  loading.value = true
  try {
    const res = await api.get('/technicien/interventions', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    interventions.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const updateStatut = async (id, statut) => {
  if (!confirm(`Changer le statut en "${statut}" ?`)) return
  try {
    await api.patch(`/interventions/${id}/statut`, { statut }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadInterventions()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const notifierArrivee = async (id) => {
  try {
    await api.post(`/interventions/${id}/notifier-arrivee`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    alert('✅ Le client a été notifié de votre arrivée !')
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

onMounted(loadInterventions)
</script>