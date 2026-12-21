import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Platform,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";

type Kopi = {
  id: number;
  nama: string;
  asal_daerah: string;
  harga: number;
};

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [list, setList] = useState<Kopi[]>([]);
  const [nama, setNama] = useState("");
  const [asal, setAsal] = useState("");
  const [harga, setHarga] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [pesan, setPesan] = useState("");

  const loadData = async () => {
    const { data, error } = await supabase
      .from("kopi")
      .select("*")
      .order("id", { ascending: true });
    if (!error && data) {
      setList(data);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setNama("");
    setAsal("");
    setHarga("");
    setEditId(null);
    setPesan("");
  };

  const handleSimpan = async () => {
    if (!nama.trim() || !asal.trim() || !harga.trim()) {
      setPesan("Nama kopi, asal daerah, dan harga wajib diisi.");
      return;
    }

    const hargaNum = Number(harga);
    if (isNaN(hargaNum) || hargaNum <= 0) {
      setPesan("Harga harus berupa angka lebih dari 0.");
      return;
    }

    setPesan("");
    if (editId !== null) {
      const { error } = await supabase
        .from("kopi")
        .update({ nama: nama.trim(), asal_daerah: asal.trim(), harga: hargaNum })
        .eq("id", editId);
      if (error) {
        setPesan("Gagal mengubah: " + error.message);
        return;
      }
    } else {
      const { error } = await supabase
        .from("kopi")
        .insert({ nama: nama.trim(), asal_daerah: asal.trim(), harga: hargaNum });
      if (error) {
        setPesan("Gagal menambah: " + error.message);
        return;
      }
    }

    resetForm();
    loadData();
  };

  const handleEdit = (item: Kopi) => {
    setEditId(item.id);
    setNama(item.nama);
    setAsal(item.asal_daerah);
    setHarga(String(item.harga));
    setPesan("");
  };

  const handleHapus = async (id: number) => {
    const lakukanHapus = async () => {
      await supabase.from("kopi").delete().eq("id", id);
      loadData();
    };

    if (Platform.OS === "web") {
      if (window.confirm("Yakin ingin menghapus data kopi ini?")) {
        await lakukanHapus();
      }
    } else {
      Alert.alert("Konfirmasi", "Yakin ingin menghapus data kopi ini?", [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: lakukanHapus },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.email} numberOfLines={1}>
          {user?.email}
        </Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        <Text style={styles.heading}>☕ Katalog Kopi Aceh</Text>

        <TextInput
          style={styles.input}
          placeholder="Nama kopi"
          value={nama}
          onChangeText={setNama}
        />
        <TextInput
          style={styles.input}
          placeholder="Asal daerah"
          value={asal}
          onChangeText={setAsal}
        />
        <TextInput
          style={styles.input}
          placeholder="Harga (angka)"
          keyboardType="numeric"
          value={harga}
          onChangeText={setHarga}
        />

        {pesan ? <Text style={styles.error}>{pesan}</Text> : null}

        <View style={styles.formActions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSimpan}>
            <Text style={styles.btnText}>
              {editId !== null ? "Simpan perubahan" : "Tambah"}
            </Text>
          </TouchableOpacity>
          {editId !== null && (
            <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={list}
          keyExtractor={(item) => String(item.id)}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.nama}</Text>
              <Text style={styles.cardSub}>{item.asal_daerah}</Text>
              <Text style={styles.cardPrice}>
                Rp {item.harga.toLocaleString("id-ID")}
              </Text>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.btnText}>Ubah</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleHapus(item.id)}
                >
                  <Text style={styles.btnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#faf6f0" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#4a2c1d",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  email: { color: "#fff", fontSize: 13, flex: 1, marginRight: 10 },
  logoutBtn: { backgroundColor: "#b91c1c", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  logoutText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 20, fontWeight: "bold", color: "#3e2723", marginBottom: 12 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7ccc8",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  error: { color: "#dc2626", fontSize: 13, marginBottom: 8 },
  formActions: { flexDirection: "row", gap: 8, marginBottom: 16 },
  primaryBtn: { backgroundColor: "#4a2c1d", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  cancelBtn: { backgroundColor: "#e5e7eb", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  cancelText: { color: "#374151", fontWeight: "600" },
  btnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  list: { flex: 1 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#efebe9",
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#3e2723" },
  cardSub: { fontSize: 13, color: "#795548", marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: "600", color: "#3e2723", marginTop: 6 },
  cardActions: { flexDirection: "row", gap: 8, marginTop: 10 },
  editBtn: { backgroundColor: "#4a2c1d", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
  deleteBtn: { backgroundColor: "#b91c1c", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
});