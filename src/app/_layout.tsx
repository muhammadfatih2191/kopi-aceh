import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { AuthProvider, useAuth } from "../lib/auth";

function Gate({ children }: { children: React.ReactNode }) {
  const { user, loading, loginWithGoogle } = useAuth();
  const [error, setError] = useState("");

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#5c3d2e" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>☕ Katalog Kopi Aceh</Text>
        <Text style={styles.subtitle}>Masuk untuk melanjutkan.</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            setError("");
            try {
              await loginWithGoogle();
            } catch (e: any) {
              setError(e.message || "Gagal login");
            }
          }}
        >
          <Text style={styles.buttonText}>G  Masuk dengan Google</Text>
        </TouchableOpacity>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Gate>
        <Stack screenOptions={{ headerShown: false }} />
      </Gate>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#faf6f0", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: "#3e2723", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6d4c41", marginBottom: 24 },
  button: { backgroundColor: "#fff", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, borderWidth: 1, borderColor: "#d7ccc8" },
  buttonText: { fontSize: 15, fontWeight: "600", color: "#3e2723" },
  error: { color: "#dc2626", marginTop: 12, textAlign: "center" },
});