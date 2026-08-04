import React, {useContext, useEffect, useState} from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {getRestaurants, Restaurant} from '../../services/restaurentService';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {AuthContext} from '../../context/AuthContext';
import {logoutUser} from '../../firebase/FirebaseAuthentication';
import {
  createGroupOrder,
  getPendingInvites,
  joinGroupOrder,
  getActiveGroupsForUser,
  GroupOrder,
} from '../../services/groupOrderService';
import {useGroupOrder} from '../../context/GroupOrderContext';

export default function Home() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {user} = useContext(AuthContext);
  const {setActiveGroupId} = useGroupOrder();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingInvites, setPendingInvites] = useState<GroupOrder[]>([]);
  const [activeGroups, setActiveGroups] = useState<GroupOrder[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);

  useEffect(() => {
    loadRestaurants();
    loadInvites();
    loadActiveGroups();
  }, []);

  const loadRestaurants = async () => {
    try {
      const data = await getRestaurants();
      setRestaurants(data);
    } catch (error) {
      console.log('Firestore Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInvites = async () => {
    if (!user?.email) return;
    try {
      const invites = await getPendingInvites(user.email);
      setPendingInvites(invites.filter(g => !g.members[user.uid]));
    } catch (e) {
      console.log('Invites error:', e);
    }
  };

  const loadActiveGroups = async () => {
    if (!user?.uid || !user?.email) return;
    try {
      const groups = await getActiveGroupsForUser(user.uid, user.email);
      setActiveGroups(groups);
    } catch (e) {
      console.log('Active groups error:', e);
    }
  };

  const handleStartGroupOrder = async () => {
    if (!user) return;
    setCreatingGroup(true);
    try {
      const groupId = await createGroupOrder(user.uid, user.email ?? '');
      setActiveGroupId(groupId);
      navigation.navigate('GroupOrder', {groupId});
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleJoinGroup = async (group: GroupOrder) => {
    if (!user) return;
    try {
      await joinGroupOrder(group.id, user.uid, user.email ?? '');
      setActiveGroupId(group.id);
      navigation.navigate('GroupOrder', {groupId: group.id});
    } catch (e: any) {
      Alert.alert('Error joining group', e.message);
    }
  };

  const handleContinueGroup = (group: GroupOrder) => {
    setActiveGroupId(group.id);
    navigation.navigate('GroupOrder', {groupId: group.id});
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const renderRestaurant = ({item}: {item: Restaurant}) => (
    <TouchableOpacity
      style={styles.restaurantCard}
      activeOpacity={0.92}
      onPress={() =>
        navigation.navigate('Menu', {
          restaurantId: item.id,
          restaurantName: item.name,
          cuisine: item.cuisine,
          menu: item.menu,
          restaurantRating: item.rating,
        })
      }>
      <Image source={{uri: item.image}} style={styles.restaurantImage} />
      <View style={styles.restaurantOverlay} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <View style={styles.restaurantMeta}>
          <Text style={styles.restaurantCuisine}>{item.cuisine}</Text>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingText}>⭐ {item.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <>
      {/* Active Group Orders */}
      {activeGroups.length > 0 && (
        <View style={styles.bannerCard}>
          <View style={styles.bannerHeader}>
            <Text style={styles.bannerIcon}>🍽</Text>
            <Text style={styles.bannerTitle}>Active Group Orders</Text>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>{activeGroups.length}</Text>
            </View>
          </View>
          {activeGroups.map(group => {
            const isHost = group.hostId === user?.uid;
            const memberCount = Object.keys(group.members).length;
            return (
              <View key={group.id} style={styles.bannerRow}>
                <View style={styles.bannerRowLeft}>
                  <Text style={styles.bannerRowTitle}>
                    {isHost ? '👑 Your group' : `By ${group.hostEmail}`}
                  </Text>
                  <Text style={styles.bannerRowSub}>
                    {memberCount} member{memberCount !== 1 ? 's' : ''} · {group.id.slice(0, 6).toUpperCase()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.continueBtn}
                  onPress={() => handleContinueGroup(group)}>
                  <Text style={styles.continueBtnText}>Continue →</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {/* Pending Invites */}
      {pendingInvites.length > 0 && (
        <View style={[styles.bannerCard, styles.inviteBannerCard]}>
          <View style={styles.bannerHeader}>
            <Text style={styles.bannerIcon}>📬</Text>
            <Text style={styles.bannerTitle}>Group Invites</Text>
            <View style={[styles.bannerBadge, styles.inviteBadge]}>
              <Text style={styles.bannerBadgeText}>{pendingInvites.length}</Text>
            </View>
          </View>
          {pendingInvites.map(invite => (
            <View key={invite.id} style={styles.bannerRow}>
              <Text style={styles.bannerRowTitle} numberOfLines={1}>
                From {invite.hostEmail}
              </Text>
              <TouchableOpacity
                style={[styles.continueBtn, styles.joinBtn]}
                onPress={() => handleJoinGroup(invite)}>
                <Text style={styles.continueBtnText}>Join</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Group Order CTA */}
      <TouchableOpacity
        style={styles.groupOrderBtn}
        onPress={handleStartGroupOrder}
        disabled={creatingGroup}
        activeOpacity={0.85}>
        <Text style={styles.groupOrderIcon}>👥</Text>
        <View style={styles.groupOrderTextBlock}>
          <Text style={styles.groupOrderTitle}>Start Group Order</Text>
          <Text style={styles.groupOrderSub}>Invite friends, order together</Text>
        </View>
        <Text style={styles.groupOrderArrow}>→</Text>
      </TouchableOpacity>

      {/* Section label */}
      <Text style={styles.sectionLabel}>Restaurants</Text>
    </>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>Good day 👋</Text>
          <Text style={styles.headerTitle}>Group Eats</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={restaurants}
        keyExtractor={item => item.id}
        renderItem={renderRestaurant}
        ListHeaderComponent={ListHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FAFAF8'},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAF8'},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerGreeting: {fontSize: 13, color: '#6B7280', marginBottom: 2},
  headerTitle: {fontSize: 24, fontWeight: '800', color: '#1A1A1A'},
  logoutBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFF3ED',
    borderRadius: 20,
  },
  logoutText: {color: '#FF6B35', fontSize: 13, fontWeight: '700'},
  listContent: {padding: 16, paddingBottom: 32},

  /* Banner cards */
  bannerCard: {
    backgroundColor: '#F0FBF0',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C6ECC6',
  },
  inviteBannerCard: {
    backgroundColor: '#FFF3ED',
    borderColor: '#FFD4BA',
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  bannerIcon: {fontSize: 16},
  bannerTitle: {fontSize: 14, fontWeight: '700', color: '#1A1A1A', flex: 1},
  bannerBadge: {
    backgroundColor: '#22C55E',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  inviteBadge: {backgroundColor: '#FF6B35'},
  bannerBadgeText: {color: '#fff', fontSize: 11, fontWeight: '700'},
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bannerRowLeft: {flex: 1, marginRight: 10},
  bannerRowTitle: {fontSize: 13, fontWeight: '600', color: '#1A1A1A', flex: 1},
  bannerRowSub: {fontSize: 11, color: '#6B7280', marginTop: 1},
  continueBtn: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  joinBtn: {backgroundColor: '#FF6B35'},
  continueBtnText: {color: '#fff', fontWeight: '700', fontSize: 12},

  /* Group order button */
  groupOrderBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#FF6B35',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 6,
  },
  groupOrderIcon: {fontSize: 26, marginRight: 12},
  groupOrderTextBlock: {flex: 1},
  groupOrderTitle: {color: '#fff', fontWeight: '800', fontSize: 16},
  groupOrderSub: {color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2},
  groupOrderArrow: {color: '#fff', fontSize: 20, fontWeight: '700'},

  /* Section */
  sectionLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 12,
  },

  /* Restaurant card */
  restaurantCard: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    height: 180,
    backgroundColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 5,
  },
  restaurantImage: {width: '100%', height: '100%', position: 'absolute'},
  restaurantOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  restaurantInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restaurantCuisine: {fontSize: 13, color: 'rgba(255,255,255,0.8)'},
  ratingPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ratingText: {fontSize: 12, color: '#fff', fontWeight: '600'},
});
