import { audioManager } from './audioManager'

class SchedulerService {
    private unsubscribe: (() => void) | null = null

    start() {
        console.log('Frontend Scheduler Listener started')

        if (window.electronAPI) {
            this.unsubscribe = window.electronAPI.onPlayBell((audioFile: string) => {
                console.log('Received play-bell from Main Process:', audioFile)
                audioManager.play(audioFile)
            })
        }
    }

    stop() {
        if (this.unsubscribe) {
            this.unsubscribe()
            this.unsubscribe = null
        }
    }
}

export const schedulerService = new SchedulerService()
