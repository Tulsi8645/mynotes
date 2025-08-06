import { useState, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert 
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateNote } from '@/api/notesApi';
import { NoteForm } from '@/components/NoteForm';
import { useLocalSearchParams, router, Stack } from 'expo-router';

export default function EditNoteScreen() {
  const { id, title, content } = useLocalSearchParams();
  const queryClient = useQueryClient();
  
  const [note, setNote] = useState({ 
    id: id as string, 
    title: title as string, 
    content: content as string 
  });

  const updateMutation = useMutation({
    mutationFn: updateNote,
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      Alert.alert('Success', 'Note updated successfully!');
      router.back();
    },
    onError: (error) => {
      Alert.alert('Error', 'Failed to update note. Please try again.');
    }
  });

  const handleSubmit = () => {
    if (!note.title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    
    updateMutation.mutate(note);
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          headerShown: true,
          headerTitle: 'Edit Note',
          headerTitleStyle: styles.headerTitle,
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerShadowVisible: false,
        }} 
      />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <NoteForm
            note={note}
            setNote={setNote}
            onSubmit={handleSubmit}
            isSubmitting={updateMutation.isPending}
            submitButtonText="Update Note"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContainer: {
    padding: 16,
    flexGrow: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
});