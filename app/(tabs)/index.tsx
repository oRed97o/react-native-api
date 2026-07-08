import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../api/axiosConfig';

type UserRow = { id: number; name: string; email: string };

export default function Home() {
  const [currentUser, setCurrentUser] = useState<{ name: string } | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data.users);
    } catch (error) {
      console.log('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem('user');
      if (!stored) {
        router.replace('/auth/login');
        return;
      }
      setCurrentUser(JSON.parse(stored));
      setCheckingAuth(false);
    })();
  }, []);

  useEffect(() => {
    if (checkingAuth) return;
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000); // poll every 5s for the "Live" counter
    return () => clearInterval(interval);
  }, [checkingAuth, fetchUsers]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    router.replace('/auth/login');
  };

  if (checkingAuth) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#28a745" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome{currentUser ? `, ${currentUser.name}` : ''}</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <View style={styles.countContainer}>
          <Text style={styles.countLabel}>Total registered member</Text>
          <View style={styles.countRow}>
            <Text style={styles.countNumber}>{users.length}</Text>
            <Text style={styles.liveText}>● Live</Text>
          </View>
        </View>

        <Text style={styles.userListLabel}>User list</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#28a745" style={{ marginTop: 20 }} />
        ) : (
          <View>
            <View style={[styles.tableRow, styles.tableHeaderRow]}>
              <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>ID</Text>
              <Text style={[styles.cell, styles.headerCell, { width: 160 }]}>Name</Text>
              <Text style={[styles.cell, styles.headerCell, { flex: 1 }]}>Email</Text>
            </View>
            <ScrollView>
              {users.map((u) => (
                <View key={u.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 40 }]}>{u.id}</Text>
                  <Text style={[styles.cell, { width: 160 }]}>{u.name}</Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{u.email}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  welcomeText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  logoutButton: { backgroundColor: '#dc3545', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6 },
  logoutText: { color: '#fff', fontWeight: '600' },
  body: { padding: 16 },
  countContainer: { backgroundColor: '#fff', borderRadius: 10, padding: 16, marginBottom: 20, elevation: 2 },
  countLabel: { fontSize: 14, color: '#666', marginBottom: 8 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  countNumber: { fontSize: 32, fontWeight: 'bold', color: '#333' },
  liveText: { color: '#28a745', fontWeight: '600', fontSize: 13 },
  userListLabel: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 8 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: '#fff' },
  tableHeaderRow: { backgroundColor: '#eaf7ed' },
  cell: { paddingVertical: 10, paddingHorizontal: 8, fontSize: 13, color: '#333' },
  headerCell: { fontWeight: 'bold', color: '#28a745' },
});