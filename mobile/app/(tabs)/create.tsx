import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert 
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addNote } from '@/api/notesApi';
import { NoteForm } from '@/components/NoteForm';
import { router } from 'expo-router';

export default function CreateNoteScreen() {
  const queryClient = useQueryClient();
  const [note, setNote] = useState({ title: '', content: '' });

  const addMutation = useMutation({
    mutationFn: addNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      Alert.alert('Success', 'Note added successfully!');
      router.push('/');
    },
    onError: (error) => {
      Alert.alert('Error', 'Failed to add note. Please try again.');
    }
  });

  const handleSubmit = () => {
    if (!note.title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    
    addMutation.mutate(note);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <NoteForm
          note={note}
          setNote={setNote}
          onSubmit={handleSubmit}
          isSubmitting={addMutation.isPending}
          submitButtonText="Add Note"
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
});