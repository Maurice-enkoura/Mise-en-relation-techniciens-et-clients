<template>
  <DashboardLayout pageTitle="Détail de la demande" :menuItems="menuItems">
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      <p class="text-gray-500 mt-2">Chargement...</p>
    </div>

    <div v-else-if="!demande" class="text-center py-12">
      <p class="text-gray-500">Demande non trouvée</p>
      <router-link to="/client/historique" class="text-blue-600 hover:underline">Retour à l'historique</router-link>
    </div>

    <div v-else class="space-y-6">
      <!-- ============ EN-TÊTE ============ -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex flex-wrap gap-2 mb-2">
              <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                'bg-red-100 text-red-700': demande.type === 'panne',
                'bg-blue-100 text-blue-700': demande.type === 'besoin'
              }">
                <i v-if="demande.type === 'panne'" class="fas fa-wrench mr-1"></i>
                <i v-else class="fas fa-tools mr-1"></i>
                {{ demande.type === 'panne' ? 'Panne' : 'Besoin' }}
              </span>
              <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                <i class="fas fa-tag mr-1"></i>
                {{ demande.categorie_nom || 'Non catégorisé' }}
              </span>
              <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="{
                'bg-yellow-100 text-yellow-700': demande.statut === 'en_attente',
                'bg-blue-100 text-blue-700': demande.statut === 'en_cours',
                'bg-green-100 text-green-700': demande.statut === 'terminee'
              }">
                <i v-if="demande.statut === 'en_attente'" class="fas fa-clock mr-1"></i>
                <i v-else-if="demande.statut === 'en_cours'" class="fas fa-spinner fa-spin mr-1"></i>
                <i v-else class="fas fa-check-circle mr-1"></i>
                {{ demande.statut }}
              </span>
              <!-- ✅ Badge si terminée -->
              <span v-if="demande.statut === 'terminee'" class="px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">
                <i class="fas fa-check-double mr-1"></i> Terminée
              </span>
            </div>
            <h1 class="text-2xl font-bold text-gray-800">{{ demande.titre }}</h1>
            <p class="text-gray-600 mt-2">{{ demande.description }}</p>
            <div class="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-400">
              <span><i class="far fa-calendar-alt mr-1"></i> {{ new Date(demande.created_at).toLocaleDateString('fr-FR') }}</span>
              <span><i class="fas fa-map-marker-alt mr-1"></i> {{ demande.adresse }}</span>
              <span v-if="demande.statut === 'terminee' && demande.intervention?.date_fin">
                <i class="fas fa-check-circle text-green-500 mr-1"></i>
                Terminée le {{ new Date(demande.intervention.date_fin).toLocaleDateString('fr-FR') }}
              </span>
            </div>
          </div>
          <div class="flex gap-2">
            <button @click="$router.push('/client/historique')" class="text-gray-400 hover:text-gray-600" title="Retour">
              <i class="fas fa-arrow-left text-xl"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- ============ DEVIS REÇUS (si en attente) ============ -->
      <div v-if="demande.statut === 'en_attente' && demande.devis && demande.devis.length > 0" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <i class="fas fa-file-invoice text-blue-600"></i>
          Devis reçus ({{ demande.devis.length }})
        </h3>
        <div v-for="dev in demande.devis" :key="dev.id" class="border border-gray-200 rounded-lg p-4 mb-3 last:mb-0 hover:bg-gray-50 transition-colors">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-full bg-blue-100 overflow-hidden flex-shrink-0">
                <img v-if="dev.technicien_photo" :src="getPhotoUrl(dev.technicien_photo)" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-lg">
                  {{ dev.technicien_nom?.charAt(0) || 'T' }}
                </div>
              </div>
              <div>
                <p class="font-semibold text-gray-800">{{ dev.technicien_nom || 'Technicien' }}</p>
                <div class="flex items-center gap-1 text-xs">
                  <span class="flex items-center gap-0.5 text-yellow-400">
                    <i class="fas fa-star"></i>
                    <span class="text-gray-700 font-medium ml-1">{{ dev.moyenne_note || 0 }}</span>
                  </span>
                  <span class="text-gray-400">({{ dev.nombre_avis || 0 }} avis)</span>
                </div>
                <p class="text-sm text-gray-600">
                  <span class="font-semibold text-blue-600">{{ dev.montant }} FCFA</span>
                  <span class="text-xs text-gray-400 ml-1">
                    ({{ dev.delai_jours }} jour(s)
                    <span v-if="dev.date_visite"> • {{ new Date(dev.date_visite).toLocaleDateString('fr-FR') }}</span>
                    <span v-if="dev.heure_visite"> à {{ dev.heure_visite.substring(0,5) }}</span>
                    )
                  </span>
                </p>
                <p v-if="dev.commentaire" class="text-xs text-gray-400 italic">"{{ dev.commentaire }}"</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button @click="accepterDevis(dev.id)" class="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-check mr-1"></i> Accepter
              </button>
              <button @click="refuserDevis(dev.id)" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
                <i class="fas fa-times mr-1"></i> Refuser
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ MESSAGE SI EN ATTENTE SANS DEVIS ============ -->
      <div v-if="demande.statut === 'en_attente' && (!demande.devis || demande.devis.length === 0)" class="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center text-yellow-800">
        <i class="fas fa-clock mr-2"></i> En attente de devis...
        <p class="text-sm text-yellow-600 mt-1">Les techniciens consultent votre demande.</p>
      </div>

      <!-- ============ SUIVI DE L'INTERVENTION ============ -->
      <div v-if="demande.statut === 'en_cours' || demande.statut === 'terminee'" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <i class="fas fa-tools text-blue-600"></i>
          Suivi de l'intervention
        </h3>

        <!-- Chronologie -->
        <div class="relative pl-8 border-l-2 border-blue-200 ml-4 space-y-6">
          <!-- Étape 1 : Devis accepté -->
          <div class="relative">
            <div class="absolute -left-7 top-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow"></div>
            <p class="font-medium text-gray-800"> Devis accepté</p>
            <p class="text-sm text-gray-500">
              {{ new Date(demande.updated_at || demande.created_at).toLocaleDateString('fr-FR') }}
              {{ new Date(demande.updated_at || demande.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
            </p>
          </div>

          <!-- Étape 2 : Intervention -->
          <div v-if="demande.intervention" class="relative">
            <div class="absolute -left-7 top-1 w-4 h-4 rounded-full" :class="demande.intervention.statut === 'terminee' ? 'bg-green-500' : 'bg-blue-500'"></div>
            <p class="font-medium text-gray-800">
              Intervention {{ demande.intervention.statut === 'terminee' ? 'terminée' : 'en cours' }}
            </p>
            <p v-if="demande.intervention.date_debut" class="text-sm text-gray-500">
              <i class="fas fa-play mr-1"></i> Débutée le {{ new Date(demande.intervention.date_debut).toLocaleDateString('fr-FR') }}
              {{ new Date(demande.intervention.date_debut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
            </p>
            <p v-if="demande.intervention.date_fin" class="text-sm text-gray-500">
              <i class="fas fa-check mr-1"></i> Terminée le {{ new Date(demande.intervention.date_fin).toLocaleDateString('fr-FR') }}
              {{ new Date(demande.intervention.date_fin).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
            </p>
          </div>

          <!-- Étape 3 : Évaluation (si terminée) -->
          <div v-if="demande.statut === 'terminee'" class="relative">
            <div class="absolute -left-7 top-1 w-4 h-4 rounded-full" :class="demande.evaluation ? 'bg-green-500' : 'bg-purple-500'"></div>
            <p v-if="demande.evaluation" class="font-medium text-green-600">
              <i class="fas fa-star mr-1"></i> Évalué par le client
            </p>
            <div v-if="demande.evaluation" class="mt-2 p-4 bg-green-50 rounded-lg border border-green-200">
              <div class="flex items-center gap-2">
                <div class="flex items-center gap-0.5 text-yellow-400">
                  <i v-for="n in 5" :key="n" :class="n <= demande.evaluation.note ? 'fas fa-star' : 'far fa-star'"></i>
                </div>
                <span class="text-sm font-medium text-gray-700">{{ demande.evaluation.note }}/5</span>
              </div>
              <p v-if="demande.evaluation.commentaire" class="text-sm text-gray-600 mt-1 italic">"{{ demande.evaluation.commentaire }}"</p>
            </div>
            <button v-else @click="evaluer(demande.id)" class="mt-3 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-all">
              <i class="fas fa-star mr-1"></i> Évaluer le technicien
            </button>
          </div>
        </div>

        <!-- Résumé des dates -->
        <div v-if="demande.statut === 'terminee'" class="mt-6 pt-6 border-t border-gray-200">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div class="bg-gray-50 rounded-lg p-3 text-center">
              <p class="text-xs text-gray-500">Demande créée</p>
              <p class="font-medium text-gray-700">{{ new Date(demande.created_at).toLocaleDateString('fr-FR') }}</p>
            </div>
            <div v-if="demande.intervention?.date_debut" class="bg-gray-50 rounded-lg p-3 text-center">
              <p class="text-xs text-gray-500">Intervention débutée</p>
              <p class="font-medium text-gray-700">{{ new Date(demande.intervention.date_debut).toLocaleDateString('fr-FR') }}</p>
            </div>
            <div v-if="demande.intervention?.date_fin" class="bg-gray-50 rounded-lg p-3 text-center">
              <p class="text-xs text-gray-500">Intervention terminée</p>
              <p class="font-medium text-gray-700">{{ new Date(demande.intervention.date_fin).toLocaleDateString('fr-FR') }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ INFOS TECHNICIEN (si intervention en cours ou terminée) ============ -->
      <div v-if="demande.statut === 'en_cours' || demande.statut === 'terminee'" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <i class="fas fa-user-cog text-blue-600"></i>
          Informations du technicien
        </h3>
        <div v-if="devisAccepte" class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-full bg-blue-100 overflow-hidden flex-shrink-0">
            <img v-if="devisAccepte.technicien_photo" :src="getPhotoUrl(devisAccepte.technicien_photo)" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-2xl">
              {{ devisAccepte.technicien_nom?.charAt(0) || 'T' }}
            </div>
          </div>
          <div>
            <p class="font-semibold text-gray-800">{{ devisAccepte.technicien_nom || 'Technicien' }}</p>
            <div class="flex items-center gap-1 text-sm">
              <span class="flex items-center gap-0.5 text-yellow-400">
                <i class="fas fa-star"></i>
                <span class="text-gray-700 font-medium ml-1">{{ devisAccepte.moyenne_note || 0 }}</span>
              </span>
              <span class="text-gray-400 text-xs">({{ devisAccepte.nombre_avis || 0 }} avis)</span>
            </div>
            <p class="text-sm text-gray-500">{{ devisAccepte.specialite || 'Spécialité non renseignée' }}</p>
          </div>
          <!-- Contact (si terminée ou en cours) -->
          <div class="flex gap-2 ml-auto">
            <a v-if="demande.technicien_telephone" :href="'tel:' + demande.technicien_telephone" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm transition-all">
              <i class="fas fa-phone mr-1"></i> Appeler
            </a>
            <a v-if="demande.technicien_telephone" :href="'https://wa.me/221' + demande.technicien_telephone.replace(/[^0-9]/g, '')" target="_blank" class="bg-[#25D366] hover:bg-[#1da851] text-white px-3 py-1.5 rounded-lg text-sm transition-all">
              <i class="fab fa-whatsapp mr-1"></i> WhatsApp
            </a>
          </div>
        </div>
      </div>

      <!-- ============ BOUTONS D'ACTION ============ -->
      <div class="flex flex-wrap gap-3">
        <button @click="$router.push('/client/historique')" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg transition-all">
          <i class="fas fa-arrow-left mr-2"></i> Retour à l'historique
        </button>
        <button v-if="demande.statut === 'en_attente'" @click="modifierDemande" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all">
          <i class="fas fa-edit mr-2"></i> Modifier la demande
        </button>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const route = useRoute()
const router = useRouter()
const demandeId = route.params.id

const menuItems = [
  { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
  { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
  { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
]

const demande = ref(null)
const loading = ref(true)

// Récupérer le devis accepté
const devisAccepte = computed(() => {
  if (!demande.value?.devis) return null
  return demande.value.devis.find(d => d.statut === 'accepte')
})

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadDemande = async () => {
  try {
    const res = await api.get(`/demandes/${demandeId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    demande.value = res.data.data
  } catch (e) {
    console.error(e)
    demande.value = null
  } finally {
    loading.value = false
  }
}

const accepterDevis = async (devisId) => {
  if (!confirm('Accepter ce devis ?')) return
  try {
    await api.post(`/devis/${devisId}/accepter`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadDemande()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const refuserDevis = async (devisId) => {
  if (!confirm('Refuser ce devis ?')) return
  try {
    await api.post(`/devis/${devisId}/refuser`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadDemande()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

const evaluer = (demandeId) => {
  router.push(`/client/evaluation/${demandeId}`)
}

const modifierDemande = () => {
  // Rediriger vers la page de modification
  router.push(`/client/demandes/${demandeId}/modifier`)
}

onMounted(loadDemande)
</script>

<style scoped>
/* Scrollbar pour la sidebar */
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