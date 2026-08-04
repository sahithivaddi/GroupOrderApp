import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {AuthContext} from '../../context/AuthContext';
import {useGroupOrder} from '../../context/GroupOrderContext';
import {inviteToGroup, GroupMember} from '../../services/groupOrderService';

type GroupOrderRouteProp = RouteProp<RootStackParamList, 'GroupOrder'>;

export default function GroupOrderScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GroupOrderRouteProp>();
  const {groupId} = route.params;
  const {user} = useContext(AuthContext);
  const {activeGroup, setActiveGroupId} = useGroupOrder();
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    setActiveGroupId(groupId);
  }, [groupId]);

  const isHost = user?.uid === activeGroup?.hostId;
  const members = activeGroup?.members ?? {};
  const membersArray = Object.entries(members) as [string, GroupMember][];
  const invitedCount = activeGroup?.invitedEmails?.length ?? 0;
  const totalItems = membersArray.reduce(
    (sum, [, m]) => sum + m.items.reduce((s, i) => s + i.quantity, 0),
    0,
  );

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    if (invitedCount >= 3) {
      Alert.alert('Max 3 participants reached');
      return;
    }
    if (inviteEmail.toLowerCase().trim() === user?.email?.toLowerCase().trim()) {
      Alert.alert('Cannot invite yourself');
      return;
    }
    if (activeGroup?.invitedEmails?.includes(inviteEmail.toLowerCase().trim())) {
      Alert.alert('Already invited', `${inviteEmail} is already invited`);
      return;
    }
    setInviting(true);
    try {
      await inviteToGroup(groupId, inviteEmail.trim());
      setInviteEmail('');
      Alert.alert('Invited!', `${inviteEmail} will see this invite when they log in`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setInviting(false);
    }
  };

  if (!activeGroup) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={styles.back}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Group Order</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Group ID card */}
        <View style={styles.groupIdCard}>
          <View style={styles.groupIdLeft}>
            <Text style={styles.groupIdLabel}>GROUP ID</Text>
            <Text style={styles.groupIdValue}>{groupId.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.hostLabel}>
              {isHost ? '👑 You are the host' : `👑 Host: ${activeGroup.hostEmail}`}
            </Text>
          </View>
          <View style={styles.groupIdRight}>
            <Text style={styles.statNum}>{membersArray.length}</Text>
            <Text style={styles.statLabel}>members</Text>
          </View>
        </View>

        {/* Members */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          {membersArray.map(([uid, member]) => {
            const memberTotal = member.items.reduce((s, i) => s + i.price * i.quantity, 0);
            return (
              <View key={uid} style={styles.memberBlock}>
                <View style={styles.memberRow}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>
                      {uid === activeGroup.hostId ? '👑' : '👤'}
                    </Text>
                  </View>
                  <Text style={styles.memberEmail} numberOfLines={1}>
                    {member.email}
                  </Text>
                  {memberTotal > 0 && (
                    <Text style={styles.memberTotal}>${memberTotal.toFixed(2)}</Text>
                  )}
                </View>
                {member.items.length === 0 ? (
                  <Text style={styles.noItemsText}>No items added yet</Text>
                ) : (
                  member.items.map((item, i) => (
                    <View key={i} style={styles.itemRow}>
                      <Text style={styles.itemDot}>·</Text>
                      <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.itemQty}>×{item.quantity}</Text>
                      <Text style={styles.itemPrice}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            );
          })}
        </View>

        {/* Invite — host only */}
        {isHost && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Invite Participants
              <Text style={styles.cardTitleSub}> ({invitedCount}/3)</Text>
            </Text>
            {activeGroup.invitedEmails.map((email, i) => {
              const hasJoined = Object.values(members).some(m => m.email === email);
              return (
                <View key={i} style={styles.inviteStatusRow}>
                  <Text style={styles.invitedEmail} numberOfLines={1}>✉️ {email}</Text>
                  <View style={[styles.statusPill, hasJoined && styles.statusPillJoined]}>
                    <Text style={[styles.statusText, hasJoined && styles.statusTextJoined]}>
                      {hasJoined ? 'Joined ✓' : 'Pending'}
                    </Text>
                  </View>
                </View>
              );
            })}
            {invitedCount < 3 && (
              <View style={styles.inviteRow}>
                <TextInput
                  style={styles.inviteInput}
                  placeholder="Enter email to invite"
                  placeholderTextColor="#B0B8C1"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={inviteEmail}
                  onChangeText={setInviteEmail}
                />
                <TouchableOpacity
                  style={styles.inviteBtn}
                  onPress={handleInvite}
                  disabled={inviting}>
                  <Text style={styles.inviteBtnText}>{inviting ? '...' : 'Invite'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Actions */}
        <TouchableOpacity
          style={styles.menuBtn}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('GroupMenu', {groupId})}>
          <Text style={styles.menuBtnText}>🍽  Browse Menu</Text>
        </TouchableOpacity>

        {isHost && (
          <TouchableOpacity
            style={[styles.checkoutBtn, totalItems === 0 && styles.disabled]}
            activeOpacity={0.85}
            onPress={() => {
              if (totalItems === 0) {
                Alert.alert('No items yet', 'Add items before checking out');
                return;
              }
              navigation.navigate('GroupCheckout', {groupId});
            }}>
            <Text style={styles.checkoutBtnText}>
              Checkout · {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#FAFAF8'},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  back: {color: '#FF6B35', fontSize: 16, fontWeight: '600'},
  headerTitle: {flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: '#1A1A1A'},
  headerSpacer: {width: 50},
  content: {padding: 16, paddingBottom: 48},

  /* Group ID */
  groupIdCard: {
    backgroundColor: '#FF6B35',
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 6,
  },
  groupIdLeft: {flex: 1},
  groupIdLabel: {fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 4},
  groupIdValue: {fontSize: 30, fontWeight: '900', color: '#fff', letterSpacing: 4, marginBottom: 8},
  hostLabel: {fontSize: 13, color: 'rgba(255,255,255,0.85)'},
  groupIdRight: {alignItems: 'center'},
  statNum: {fontSize: 28, fontWeight: '800', color: '#fff'},
  statLabel: {fontSize: 11, color: 'rgba(255,255,255,0.7)'},

  /* Cards */
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  cardTitle: {fontSize: 15, fontWeight: '800', color: '#1A1A1A', marginBottom: 14},
  cardTitleSub: {fontWeight: '400', color: '#6B7280'},

  /* Members */
  memberBlock: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  memberRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 6},
  memberAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF3ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  memberAvatarText: {fontSize: 14},
  memberEmail: {flex: 1, fontSize: 13, fontWeight: '600', color: '#1A1A1A'},
  memberTotal: {fontSize: 14, fontWeight: '800', color: '#FF6B35'},
  noItemsText: {fontSize: 12, color: '#B0B8C1', fontStyle: 'italic', marginLeft: 36},
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 36,
    paddingVertical: 3,
    gap: 6,
  },
  itemDot: {fontSize: 16, color: '#D1D5DB'},
  itemName: {flex: 1, fontSize: 13, color: '#6B7280'},
  itemQty: {fontSize: 12, color: '#9CA3AF'},
  itemPrice: {fontSize: 13, fontWeight: '600', color: '#374151', minWidth: 48, textAlign: 'right'},

  /* Invite */
  inviteStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  invitedEmail: {fontSize: 13, color: '#374151', flex: 1, marginRight: 8},
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
  },
  statusPillJoined: {backgroundColor: '#D1FAE5'},
  statusText: {fontSize: 11, fontWeight: '700', color: '#D97706'},
  statusTextJoined: {color: '#059669'},
  inviteRow: {flexDirection: 'row', gap: 8, marginTop: 12},
  inviteInput: {
    flex: 1,
    height: 46,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1A1A1A',
    backgroundColor: '#FAFAF8',
  },
  inviteBtn: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 18,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
  },
  inviteBtnText: {color: '#fff', fontWeight: '700', fontSize: 14},

  /* Action buttons */
  menuBtn: {
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuBtnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  checkoutBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 6,
  },
  checkoutBtnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  disabled: {opacity: 0.4},
});
