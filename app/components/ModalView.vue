<template>
  <div v-if="isVisible" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
       <!-- Header avec profil et progression  -->
      <div class="modal-header">
        <div class="user-info">
          <img :src="currentStory.user.avatar" :alt="currentStory.user.name" class="user-avatar">
          <span class="user-name">{{ currentStory.user.name }}</span>
          <span class="story-time">{{ formatTime(currentStory.timestamp) }}</span>
        </div>
        <button class="close-btn" @click="closeModal">&times;</button>
      </div>

       <!-- Barre de progression  -->
      <div class="progress-container">
        <div 
          v-for="(story, index) in stories" 
          :key="index"
          class="progress-bar"
          :class="{ 'active': currentStoryIndex === index }"
        >
          <div 
            class="progress-fill" 
            :style="{ width: currentStoryIndex === index ? progress + '%' : '0%' }"
          ></div>
        </div>
      </div>

     <!-- Contenu de la story  -->
           <div class="story-content">
     
        <img 
          v-if="currentStory.type === 'image' && currentStory.url" 
          :src="currentStory.url" 
          :alt="currentStory.caption"
          class="story-media"
          @load="handleMediaLoad"
        />
        
         <!-- Vidéo  -->
        <video 
          v-else-if="currentStory.type === 'video' && currentStory.url"
          :src="currentStory.url"
          class="story-media"
          ref="videoPlayer"
          @loadeddata="handleMediaLoad"
          @ended="nextStory"
          controls
        ></video>

       <!-- Légende  -->
        <div v-if="currentStory.caption" class="story-caption">
          {{ currentStory.caption }}
        </div>
      </div>

       <!-- Navigation  -->
      <button class="nav-btn prev-btn" @click="prevStory" :disabled="currentStoryIndex === 0">
        ‹
      </button>
      <button class="nav-btn next-btn" @click="nextStory" :disabled="currentStoryIndex === stories.length - 1">
        ›
      </button>

       <!-- Action  -->
      <div class="story-actions">
        <button class="action-btn" @click="pausePlay">
          {{ isPaused ? '▶' : '⏸' }}
        </button>
        <button class="action-btn" @click="likeStory">
           {{ isLike ? '🤍' : '❤️' }}
        </button>
        <button class="action-btn" @click="shareStory">
          📤
        </button>
      </div>
    </div>
  </div>
 
</template>

<script>
export default {
  name: 'ModalView',
  props: {
    stories: {
      type: Array,
      required: true,
      default: () => []
    },
    initialIndex: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      isVisible: false,
      currentStoryIndex: 0,
      progress: 0,
      isPaused: false,
      isLike:false,
      progressInterval: null,
      storyDuration: 5000, // 5 secondes par défaut
      startTime: null
    }
  },
  computed: {
    currentStory() {
      return this.stories[this.currentStoryIndex] || {}
    }
  },
  watch: {
    currentStoryIndex() {
      this.resetProgress()
      this.startProgress()
    },
    isPaused(paused) {
      if (paused) {
        this.pauseProgress()
      } else {
        this.startProgress()
      }
    }
    // isLike(continue) {
    //   if (continue) {
    //     this.startProgress()
    //   }else{
    //     this.startProgress()
    //   }
    // }
  },
  methods: {
    openModal(initialIndex = 0) {
      this.currentStoryIndex = initialIndex
      this.isVisible = true
      this.resetProgress()
      this.startProgress()
      document.body.style.overflow = 'hidden'
    },
    
    closeModal() {
      this.isVisible = false
      this.pauseProgress()
      document.body.style.overflow = ''
      this.$emit('closed')
    },
    
    nextStory() {
      if (this.currentStoryIndex < this.stories.length - 1) {
        this.currentStoryIndex++
      } else {
        this.closeModal()
      }
    },
    
    prevStory() {
      if (this.currentStoryIndex > 0) {
        this.currentStoryIndex--
      }
    },
    
    startProgress() {
      this.pauseProgress()
      this.startTime = Date.now()
      
      this.progressInterval = setInterval(() => {
        if (!this.isPaused) {
          const elapsed = Date.now() - this.startTime
          this.progress = (elapsed / this.storyDuration) * 100
          
          if (this.progress >= 100) {
            this.nextStory()
          }
        }
      }, 50)
    },
    
    pauseProgress() {
      if (this.progressInterval) {
        clearInterval(this.progressInterval)
        this.progressInterval = null
      }
    },
    
    resetProgress() {
      this.pauseProgress()
      this.progress = 0
      this.isPaused = false
    },
    
    pausePlay() {
      this.isPaused = !this.isPaused
      
      // Gérer la vidéo si c'est une story vidéo
      if (this.currentStory.type === 'video' && this.$refs.videoPlayer) {
        const video = this.$refs.videoPlayer
        if (this.isPaused) {
          video.pause()
        } else {
          video.play()
        }
      }
    },
    
    handleMediaLoad() {
      if (this.currentStory.type === 'video' && this.$refs.videoPlayer) {
        const video = this.$refs.videoPlayer
        this.storyDuration = video.duration * 1000 || this.storyDuration
        video.play().catch(console.error)
      }
      this.resetProgress()
      this.startProgress()
    },
    
    likeStory() {
      this.$emit('storyLiked', this.currentStoryIndex)
    },
    
    shareStory() {
      this.$emit('storyShared', this.currentStoryIndex)
    },
    
    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  },
  
  beforeUnmount() {
    this.pauseProgress()
    document.body.style.overflow = ''
  }
}
</script>

<style scoped>

</style>