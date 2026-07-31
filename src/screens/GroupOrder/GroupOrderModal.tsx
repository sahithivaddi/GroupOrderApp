import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
} from 'react-native';

interface Props {
  visible: boolean;
  groupOrderLink: string;
  onClose: () => void;
}

const GroupOrderModal: React.FC<Props> = ({
  visible,
  groupOrderLink,
  onClose,
}) => {
  const shareGroupOrder = async (groupLink: string) => {
    try {
      await Share.share({
        title: 'Join my group order',
        message: `🍔 Join my group order!\n\n${groupLink}`,
        url: groupLink, // Used by iOS
      });
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Group Order</Text>

          <Text style={styles.description}>
            Invite friends to add their favorite menu items before checkout.
          </Text>

          <View style={styles.linkContainer}>
            <Text>{groupOrderLink}</Text>
          </View>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={() => shareGroupOrder(groupOrderLink)}
          >
            <Text style={styles.shareText}>Share Link</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default GroupOrderModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  container: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
  linkContainer: {
    backgroundColor: '#F4F4F4',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  shareButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  cancel: {
    textAlign: 'center',
    marginTop: 18,
    color: '#555',
    fontSize: 15,
  },
});
