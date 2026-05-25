import { Howl } from 'howler'

class AudioManager {
    private currentSound: Howl | null = null

    play(src: string) {
        // Stop current sound if playing
        if (this.currentSound) {
            this.currentSound.stop()
        }

        // Determine if it's a local file path or a bundled asset
        // For now we assume all custom sounds are file paths or URLs

        this.currentSound = new Howl({
            src: [src],
            html5: true, // Force HTML5 Audio to support large files & streams
            onend: () => {
                console.log('Finished playing')
            },
            onloaderror: (_id: number, error: unknown) => {
                console.error('Error loading sound:', error)
            }
        })

        this.currentSound.play()
    }

    stop() {
        if (this.currentSound) {
            this.currentSound.stop()
        }
    }

    // Preload default sounds
    preloadDefaults() {
        const defaults = ['/bell-long.mp3', '/bell-short.mp3']
        defaults.forEach(src => {
            new Howl({
                src: [src],
                preload: true
            })
        })
    }
}

export const audioManager = new AudioManager()
