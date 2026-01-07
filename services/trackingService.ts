import { doc, setDoc, arrayUnion, updateDoc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export const captureUserDeviceData = async (userId: string) => {
    try {
        const userAgent = navigator.userAgent;
        const language = navigator.language;
        // navigator.platform is deprecated but still widely supported.
        const platformRaw = navigator.platform || 'unknown';

        // Simple OS detection from User Agent
        let os = 'Unknown OS';
        if (userAgent.indexOf("Win") !== -1) os = "Windows";
        if (userAgent.indexOf("Mac") !== -1) os = "MacOS";
        if (userAgent.indexOf("X11") !== -1) os = "UNIX";
        if (userAgent.indexOf("Linux") !== -1) os = "Linux";
        if (userAgent.indexOf("Android") !== -1) os = "Android";
        if (userAgent.indexOf("like Mac") !== -1) os = "iOS";

        const screenResolution = `${window.screen.width}x${window.screen.height}`;
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const cookiesEnabled = navigator.cookieEnabled;
        const timestamp = new Date().toISOString();

        // Fetch location data (Country, State) based on IP
        let locationData = { country: 'unknown', region: 'unknown', city: 'unknown' };
        try {
            const response = await fetch('https://ipapi.co/json/');
            if (response.ok) {
                const data = await response.json();
                locationData = {
                    country: data.country_name || 'unknown',
                    region: data.region || 'unknown',
                    city: data.city || 'unknown'
                };
            }
        } catch (locError) {
            console.warn("⚠️ Could not fetch location data:", locError);
        }

        const deviceData = {
            userAgent,
            language,
            platform: platformRaw,
            os,
            screenResolution,
            timeZone,
            cookiesEnabled,
            ...locationData, // Spread country, region, city
            lastLoginAt: timestamp
        };

        const userRef = doc(db, "users", userId);

        // Check if user doc exists
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            await setDoc(userRef, {
                deviceInfo: deviceData,
                loginHistory: [deviceData]
            }, { merge: true });
        } else {
            await updateDoc(userRef, {
                deviceInfo: deviceData,
                loginHistory: arrayUnion(deviceData)
            });
        }

        console.log("✅ Device data captured for user:", userId);

    } catch (error) {
        console.error("❌ Error capturing device data:", error);
    }
};
