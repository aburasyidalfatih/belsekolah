import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function getHijriDate(date: Date): string {
    try {
        return new Intl.DateTimeFormat('id-ID-u-ca-islamic-civil', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date)
    } catch (e) {
        // Fallback if islamic calendar not supported
        return date.toLocaleDateString('id-ID') + ' (Hijriyah)'
    }
}
