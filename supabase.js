
const SUPABASE_URL = "https://nubpplohfoeksjwneprt.supabase.co";
const SUPABASE_KEY = "sb_publishable_lvv0yP6O-wmsNJImqRFRKA_ZG7zq7PB";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// USER AUTHENTICATION

async function usernameAuth(action, username, password) {
    const { data, error } = await supabaseClient.functions.invoke(
        "username-auth",
        {
            body: {
                action,
                username: username.trim().toLowerCase(),
                password
            }
        }
    );

    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    return data;
}

async function registerUser(username, password) {
    await usernameAuth("register", username, password);
    return await loginUser(username, password);
}

async function loginUser(username, password) {
    const data = await usernameAuth("login", username, password);

    if (!data.session) {
        throw new Error("Login failed. No session received.");
    }

    const { error } = await supabaseClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
    });

    if (error) throw error;

    return data;
}

async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) throw error;
}

async function getCurrentUser() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error) return null;

    return data.user;
}

async function getUserProfile() {
    const user = await getCurrentUser();

    if (!user) return null;

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error) throw error;

    return data;
}

// JEOLEE FAN PHOTO SUBMISSIONS

async function submitFanPhoto(file, caption) {
    if (!file) {
        throw new Error("Please choose a photo first.");
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Only JPG, PNG, WEBP, and GIF images are allowed.");
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error("Your photo must be 5 MB or smaller.");
    }

    caption = String(caption || "").trim();

    if (caption.length > 300) {
        throw new Error("Caption must be 300 characters or less.");
    }

    const extension = file.name.split(".").pop().toLowerCase();
    const fileName = `${crypto.randomUUID()}.${extension}`;
    const filePath = `submissions/${fileName}`;

    const { error: uploadError } = await supabaseClient
        .storage
        .from("fan-photos")
        .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
        });

    if (uploadError) {
        throw uploadError;
    }

    const { error: databaseError } = await supabaseClient
        .from("fan_photo_submissions")
        .insert({
            image_path: filePath,
            caption: caption,
            status: "pending"
        });

    if (databaseError) {
        await supabaseClient
            .storage
            .from("fan-photos")
            .remove([filePath]);

        throw databaseError;
    }

    return {
        success: true,
        message: "Your photo is waiting for approval!"
    };
}

// GET APPROVED FAN PHOTOS

async function getApprovedFanPhotos() {
    const { data, error } = await supabaseClient
        .from("fan_photo_submissions")
        .select("id, image_path, caption, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    return data.map(photo => {
        const { data: imageData } = supabaseClient
            .storage
            .from("fan-photos")
            .getPublicUrl(photo.image_path);

        return {
            ...photo,
            imageUrl: imageData.publicUrl
        };
    });
}
