
const SUPABASE_URL = "https://nubpplohfoeksjwneprt.supabase.co";
const SUPABASE_KEY = "sb_publishable_lvv0yP6O-wmsNJImqRFRKA_ZG7zq7PB";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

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
