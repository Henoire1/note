<template>
  <div class="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">
       Publier une nouvelle Story
    </h2>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Titre -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Titre <span class="text-red-500">*</span>
        </label>
        <input
          v-model="storyData.title"
          type="text"
          required
          placeholder="Donnez un titre à votre story"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        />
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Description (optionnel)
        </label>
        <textarea
          v-model="storyData.content"
          placeholder="Ajoutez une description..."
          rows="3"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        />
      </div>

      <!-- Type de média -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Type de contenu <span class="text-red-500">*</span>
        </label>
        <div class="flex space-x-4">
          <button
            type="button"
            @click="storyData.mediaType = 'image'"
            :class="[
              'flex-1 px-4 py-3 rounded-lg border transition-all duration-200',
              storyData.mediaType === 'image'
                ? 'bg-blue-50 border-blue-500 text-blue-600'
                : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
            ]"
          >
            <div class="flex items-center justify-center space-x-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Image</span>
            </div>
          </button>
          <button
            type="button"
            @click="storyData.mediaType = 'video'"
            :class="[
              'flex-1 px-4 py-3 rounded-lg border transition-all duration-200',
              storyData.mediaType === 'video'
                ? 'bg-blue-50 border-blue-500 text-blue-600'
                : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
            ]"
          >
            <div class="flex items-center justify-center space-x-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span>Vidéo</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Upload de fichier -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          {{ storyData.mediaType === 'image' ? 'Image' : 'Vidéo' }} 
          <span class="text-red-500">*</span>
        </label>
        
        <!-- Zone de drop -->
        <div
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @drop.prevent="handleDrop"
          :class="[
            'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
            dragOver
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50',
            previewUrl ? 'border-solid border-blue-500' : ''
          ]"
          @click="$refs.fileInput.click()"
        >
          <input
            ref="fileInput"
            type="file"
            :accept="storyData.mediaType === 'image' 
              ? 'image/jpeg,image/png,image/gif,image/webp'
              : 'video/mp4,video/webm'"
            @change="handleFileChange"
            class="hidden"
          />
          
          <div v-if="!previewUrl">
            <div class="mx-auto w-12 h-12 mb-4 text-gray-400">
              <svg class="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p class="text-gray-600 font-medium">
              Cliquez ou glissez-déposez votre fichier
            </p>
            <!-- taille du fichier  a soumettre -->
            <p class="text-sm text-gray-500 mt-2">
              Formats acceptés : {{ storyData.mediaType === 'image' 
                ? 'JPG, PNG, GIF, WebP' 
                : 'MP4, WebM' }} - Max 10MB
            </p>
          </div>
          
          <!-- Preview -->
          <div v-else class="space-y-4">
            <div class="relative inline-block">
              <div v-if="storyData.mediaType === 'image'">
                <img 
                  :src="previewUrl" 
                  alt="Preview" 
                  class="max-h-64 rounded-lg shadow-md mx-auto"
                />
              </div>
              <div v-else>
                <video 
                  :src="previewUrl" 
                  controls 
                  class="max-h-64 rounded-lg shadow-md mx-auto"
                />
              </div>
              
              <!-- Bouton supprimer -->
              <button
                type="button"
                @click.stop="removeFile"
                class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p class="text-sm text-gray-600">
              {{ storyData.mediaFile?.name }}
              ({{ formatFileSize(storyData.mediaFile?.size) }})
            </p>
          </div>
        </div>
      </div>

      <!-- Options -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Durée -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Durée d'affichage
          </label>
          <select
            v-model="storyData.duration"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
          >
            <option value="6">6 heures</option>
            <option value="12">12 heures</option>
            <option value="24">24 heures</option>
            <option value="48">48 heures</option>
          </select>
        </div>
      </div>

      <!-- Options supplémentaires -->
      <div class="space-y-4">
        <!-- Statut -->
        <div class="flex items-center">
          <input
            v-model="storyData.isActive"
            type="checkbox"
            id="isActive"
            class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label for="isActive" class="ml-2 text-gray-700 cursor-pointer">
            Publier immédiatement
          </label>
        </div>

        <!-- Catégories -->
        <div v-if="categories.length">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Catégories
          </label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              @click="toggleCategory(category.id)"
              :class="[
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                selectedCategories.includes(category.id)
                  ? 'bg-blue-100 text-blue-700 border border-blue-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              {{ category.name }}
            </button>
          </div>
        </div>

        <!-- CTA Personnalisé -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Texte du bouton d'action
          </label>
          <input
            v-model="storyData.ctaText"
            type="text"
            placeholder="Ex: Voir plus, Acheter, Réserver..."
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
          />
        </div>
      </div>

      <!-- Messages d'erreur/succès -->
      <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div class="flex items-center text-red-700">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{{ error }}</span>
        </div>
      </div>

      <div v-if="success" class="p-4 bg-green-50 border border-green-200 rounded-lg">
        <div class="flex items-center text-green-700">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <span>{{ success }}</span>
        </div>
      </div>

      <!-- Boutons d'action -->
      <div class="flex justify-between pt-4 border-t">
        <button
          type="button"
          @click="resetForm"
          :disabled="uploading"
          class="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-all duration-200"
        >
          Réinitialiser
        </button>
        
        <div class="flex space-x-4">
          <button
            type="button"
            @click="saveAsDraft"
            :disabled="uploading"
            class="px-6 py-3 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 transition-all duration-200"
          >
            Sauvegarder comme brouillon
          </button>
          
          <button
            type="submit"
            :disabled="uploading || !isFormValid"
            :class="[
              'px-6 py-3 rounded-lg font-medium transition-all duration-200',
              uploading || !isFormValid
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            ]"
          >
            <span v-if="uploading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Publication en cours...
            </span>
            <span v-else>
              {{ storyData.isActive ? 'Publier' : 'Sauvegarder' }} la Story
            </span>
          </button>
        </div>
      </div>
    </form>

    <!-- Stats -->
    <div v-if="stats" class="mt-8 pt-6 border-t">
      <h3 class="text-lg font-medium text-gray-700 mb-4">📊 Statistiques</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-gray-50 p-4 rounded-lg">
          <div class="text-2xl font-bold text-gray-800">{{ stats.totalStories }}</div>
          <div class="text-sm text-gray-600">Stories totales</div>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <div class="text-2xl font-bold text-green-600">{{ stats.activeStories }}</div>
          <div class="text-sm text-gray-600">Actives</div>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <div class="text-2xl font-bold text-blue-600">{{ stats.draftStories }}</div>
          <div class="text-sm text-gray-600">Brouillons</div>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <div class="text-2xl font-bold text-purple-600">{{ stats.totalViews }}</div>
          <div class="text-sm text-gray-600">Vues totales</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'

const props = defineProps({
  // Catégories disponibles
  categories: {
    type: Array,
    default: () => [
      { id: 1, name: 'Promotion' },
      { id: 2, name: 'Nouveauté' },
      { id: 3, name: 'Événement' },
      { id: 4, name: 'Tutoriel' }
    ]
  },
  // Callback pour la soumission
  onSubmit: {
    type: Function,
    default: (storyData) => {
      console.log('Story data:', storyData)
      return Promise.resolve()
    }
  }
})

const emit = defineEmits(['story-created', 'story-draft-saved'])

// Références
const fileInput = ref(null)

// State
const storyData = reactive({
  title: '',
  content: '',
  mediaType: 'image',
  mediaFile: null,
  duration: '24',
  isActive: true,
  targetUrl: '',
  ctaText: 'Voir plus'
})

const previewUrl = ref('')
const dragOver = ref(false)
const uploading = ref(false)
const error = ref('')
const success = ref('')
const selectedCategories = ref([])

// Statistiques exemple
const stats = ref({
  totalStories: 24,
  activeStories: 8,
  draftStories: 3,
  totalViews: '1.2k'
})

// Computed
const isFormValid = computed(() => {
  return storyData.title.trim() && storyData.mediaFile
})

// Méthodes
const handleFileChange = (event) => {
  const file = event.target.files[0]
  processFile(file)
}

const handleDrop = (event) => {
  dragOver.value = false
  const file = event.dataTransfer.files[0]
  processFile(file)
}

const processFile = (file) => {
  if (!file) return

  // Validation du type
  const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  const validVideoTypes = ['video/mp4', 'video/webm']

  if (storyData.mediaType === 'image' && !validImageTypes.includes(file.type)) {
    error.value = 'Format d\'image non supporté. Utilisez JPG, PNG, GIF ou WebP.'
    return
  }

  if (storyData.mediaType === 'video' && !validVideoTypes.includes(file.type)) {
    error.value = 'Format vidéo non supporté. Utilisez MP4 ou WebM.'
    return
  }

  // Validation de la taille
  if (file.size > 10 * 1024 * 1024) {
    error.value = 'Le fichier ne doit pas dépasser 10MB'
    return
  }

  storyData.mediaFile = file
  error.value = ''

  // Créer preview
  const reader = new FileReader()
  reader.onloadend = () => {
    previewUrl.value = reader.result
  }
  reader.readAsDataURL(file)
}

const removeFile = () => {
  storyData.mediaFile = null
  previewUrl.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const toggleCategory = (categoryId) => {
  const index = selectedCategories.value.indexOf(categoryId)
  if (index > -1) {
    selectedCategories.value.splice(index, 1)
  } else {
    selectedCategories.value.push(categoryId)
  }
}

const resetForm = () => {
  storyData.title = ''
  storyData.content = ''
  storyData.mediaType = 'image'
  storyData.mediaFile = null
  storyData.duration = '24'
  storyData.isActive = true
  storyData.targetUrl = ''
  storyData.ctaText = 'Voir plus'
  selectedCategories.value = []
  previewUrl.value = ''
  error.value = ''
  success.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const saveAsDraft = async () => {
  const draftData = {
    ...storyData,
    isActive: false,
    categories: selectedCategories.value
  }
  
  try {
    await props.onSubmit(draftData)
    success.value = 'Story sauvegardée comme brouillon'
    emit('story-draft-saved', draftData)
    resetForm()
  } catch (err) {
    error.value = 'Erreur lors de la sauvegarde'
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) {
    error.value = 'Veuillez remplir tous les champs obligatoires'
    return
  }

  uploading.value = true
  error.value = ''
  success.value = ''

  const formData = {
    ...storyData,
    categories: selectedCategories.value,
    timestamp: new Date().toISOString(),
    id: Date.now() // ID temporaire
  }

  try {
    await props.onSubmit(formData)
    success.value = storyData.isActive 
      ? 'Story publiée avec succès !' 
      : 'Story sauvegardée'
    
    emit('story-created', formData)
    
    if (storyData.isActive) {
      resetForm()
    }
  } catch (err) {
    error.value = err.message || 'Une erreur est survenue'
  } finally {
    uploading.value = false
  }
}
</script>