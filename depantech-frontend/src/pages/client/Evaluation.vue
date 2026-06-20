<template>
  <DashboardLayout pageTitle="Évaluer le technicien" :menuItems="menuItems">
    <div class="max-w-2xl mx-auto">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <!-- Bouton retour -->
        <div class="mb-4">
          <button @click="$router.back()" class="text-gray-500 hover:text-gray-700 transition-colors">
            <i class="fas fa-arrow-left mr-2"></i> Retour
          </button>
        </div>

        <div class="text-center mb-8">
          <div class="text-5xl mb-4">⭐</div>
          <h2 class="text-2xl font-bold text-gray-800">Évaluer le technicien</h2>
          <p class="text-gray-500">Votre avis est important pour la communauté</p>
        </div>

        <!-- Infos de l'intervention -->
        <div class="bg-gray-50 rounded-xl p-4 mb-6">
          <div class="flex items-center gap-4 mb-3">
            <div class="w-16 h-16 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
              <img 
                v-if="technicien?.photo_url" 
                :src="getPhotoUrl(technicien.photo_url)" 
                :alt="technicien.nom"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-blue-600 font-bold text-xl">
                {{ technicien?.nom?.charAt(0) || 'T' }}
              </div>
            </div>
            <div>
              <p class="font-semibold text-gray-800">{{ technicien?.nom }}</p>
              <p class="text-sm text-gray-500">
                <i class="fas fa-tools mr-1"></i>
                {{ technicien?.specialite }}
              </p>
              <p class="text-sm text-gray-500">
                <i class="fas fa-star text-yellow-400 mr-1"></i>
                {{ technicien?.moyenne_note || 0 }}/5 ({{ technicien?.nombre_avis || 0 }} avis)
              </p>
            </div>
          </div>
          <p class="text-sm text-gray-500">Demande</p>
          <p class="font-medium text-gray-800">{{ demande?.titre }}</p>
          <p class="text-sm text-gray-600">{{ demande?.description }}</p>
        </div>

        <form @submit.prevent="submitEvaluation">
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">Note</label>
            <div class="flex gap-2 text-3xl">
              <button
                v-for="n in 5"
                :key="n"
                type="button"
                @click="form.note = n"
                class="transition-all hover:scale-110"
                :class="n <= form.note ? 'text-yellow-400' : 'text-gray-300'"
              >
                <i class="fas fa-star"></i>
              </button>
            </div>
            <p class="text-sm text-gray-400 mt-1">
              {{ notesLabels[form.note] || 'Sélectionnez une note' }}
            </p>
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">Commentaire</label>
            <textarea
              v-model="form.commentaire"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="4"
              placeholder="Partagez votre expérience avec le technicien..."
            ></textarea>
          </div>

          <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {{ error }}
          </div>

          <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all" :disabled="loading">
            <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
            {{ loading ? 'Envoi...' : 'Publier l\'évaluation' }}
          </button>
        </form>

        <div v-if="success" class="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-center">
          <i class="fas fa-check-circle mr-2"></i>
          Évaluation envoyée avec succès ! Merci pour votre retour.
          <br>
          <router-link to="/client" class="text-blue-600 hover:underline font-medium mt-2 inline-block">
            Retour au tableau de bord
          </router-link>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const router = useRouter()
const route = useRoute()
const demandeId = route.params.id

const menuItems = [
  { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
  { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
  { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
]

const notesLabels = {
  1: '⭐ Très insatisfait',
  2: '⭐⭐ Insatisfait',
  3: '⭐⭐⭐ Neutre',
  4: '⭐⭐⭐⭐ Satisfait',
  5: '⭐⭐⭐⭐⭐ Très satisfait'
}

const demande = ref({})
const technicien = ref({})
const form = ref({ note: 0, commentaire: '' })
const loading = ref(false)
const error = ref('')
const success = ref(false)

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const loadData = async () => {
  try {
    const res = await api.get(`/demandes/${demandeId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    const data = res.data.data
    demande.value = data

    const devisAccepte = data.devis?.find(d => d.statut === 'accepte')
    if (devisAccepte) {
      technicien.value = {
        nom: devisAccepte.technicien_nom,
        photo_url: devisAccepte.technicien_photo,
        specialite: data.categorie_nom || 'Non renseignée',
        moyenne_note: devisAccepte.moyenne_note || 0,
        nombre_avis: devisAccepte.nombre_avis || 0
      }
    }
  } catch (e) {
    console.error(e)
    error.value = 'Erreur lors du chargement des données'
  }
}

const submitEvaluation = async () => {
  if (form.value.note === 0) {
    error.value = 'Veuillez sélectionner une note'
    return
  }

  error.value = ''
  loading.value = true

  try {
    const interventionId = demande.value.intervention?.id
    if (!interventionId) throw new Error('Aucune intervention associée')
    await api.post(`/interventions/${interventionId}/evaluation`, form.value, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    success.value = true
    setTimeout(() => router.push('/client'), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Erreur lors de l\'envoi'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>