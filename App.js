import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  FlatList, ScrollView, Image
} from 'react-native';

import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==========================================
// CampusCart - Portfolio Configuration
// ==========================================
// Demo placeholders only.
// Never publish real API keys or passwords on GitHub.

const API_KEY = 'YOUR_RESTDB_API_KEY';
const USERS_URL = 'https://YOUR_DATABASE.restdb.io/rest/students';
const LISTINGS_URL = 'https://YOUR_DATABASE.restdb.io/rest/products';
const ORDERS_URL = 'https://YOUR_DATABASE.restdb.io/rest/orders';
const MESSAGES_URL = 'https://YOUR_DATABASE.restdb.io/rest/messages';

// ==========================================

function StatusBanner({ banner }) {
  if (!banner || !banner.text) return null;

  let boxStyle = styles.bannerInfo;
  let textStyle = styles.bannerInfoText;

  if (banner.type === 'success') {
    boxStyle = styles.bannerSuccess;
    textStyle = styles.bannerSuccessText;
  } else if (banner.type === 'delete' || banner.type === 'error') {
    boxStyle = styles.bannerDelete;
    textStyle = styles.bannerDeleteText;
  } else if (banner.type === 'sold') {
    boxStyle = styles.bannerSold;
    textStyle = styles.bannerSoldText;
  }

  return (
    <View style={[styles.bannerBase, boxStyle]}>
      <Text style={[styles.bannerTextBase, textStyle]}>
        {banner.text}
      </Text>
    </View>
  );
}

function LoginScreen({ onLoginSuccess, goToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('loginState')
      .then((saved) => {
        if (saved) onLoginSuccess(JSON.parse(saved));
      })
      .catch(() => {});
  }, []);

  const handleLogin = () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setBanner({
        text: 'Please enter email and password',
        type: 'error'
      });
      return;
    }

    setBanner({ text: 'Connecting...', type: 'info' });

    const options = {
      method: 'GET',
      headers: {
        'cache-control': 'no-cache',
        'x-apikey': API_KEY
      }
    };

    fetch(USERS_URL, options)
      .then((res) => {
        if (!res.ok) {
          setBanner({
            text: 'Server Error HTTP ' + res.status,
            type: 'error'
          });
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;

        const found = Array.isArray(data) && data.find(
          (u) =>
            u.email &&
            u.email.trim().toLowerCase() === cleanEmail &&
            String(u.password) === String(password)
        );

        if (found) {
          setBanner(null);
          AsyncStorage.setItem('loginState', JSON.stringify(found));
          onLoginSuccess(found);
        } else {
          setBanner({
            text: 'Account not found. Please Sign Up first.',
            type: 'error'
          });
        }
      })
      .catch((err) => {
        console.error(err);
        setBanner({
          text: 'Connection blocked (CORS). Check API settings.',
          type: 'error'
        });
      });
  };

  return (
    <View style={styles.center}>
      <Text style={styles.title}>CampusCart</Text>

      <StatusBanner banner={banner} />

      <TextInput
        style={styles.authInput}
        placeholder="Email"
        placeholderTextColor="darkgray"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.authInput}
        placeholder="Password"
        placeholderTextColor="darkgray"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={true}
      />

      <TouchableOpacity style={styles.btn} onPress={handleLogin}>
        <Text style={styles.btnText}>LOGIN</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={goToRegister}
      >
        <Text style={styles.btnText}>SIGN UP</Text>
      </TouchableOpacity>
    </View>
  );
}

function RegisterScreen({ onRegisterSuccess, goBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [banner, setBanner] = useState(null);

  const handleRegister = () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!username || !password || !cleanEmail || !phone) {
      setBanner({
        text: 'Please fill all fields',
        type: 'error'
      });
      return;
    }

    if (
      !cleanEmail.endsWith('.edu.sa') &&
      !cleanEmail.endsWith('.edu')
    ) {
      setBanner({
        text: 'University email required (.edu.sa / .edu)',
        type: 'error'
      });
      return;
    }

    setBanner({ text: 'Creating account...', type: 'info' });

    const options = {
      method: 'POST',
      headers: {
        'cache-control': 'no-cache',
        'x-apikey': API_KEY,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        username,
        password,
        email: cleanEmail,
        phone,
        verified: true
      })
    };

    fetch(USERS_URL, options)
      .then((res) => {
        if (!res.ok) {
          setBanner({
            text: 'Server Rejected HTTP ' + res.status,
            type: 'error'
          });
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setBanner(null);
          AsyncStorage.setItem('loginState', JSON.stringify(data));
          onRegisterSuccess(data);
        }
      })
      .catch((err) => {
        console.error(err);
        setBanner({
          text: 'Connection blocked (CORS). Check API settings.',
          type: 'error'
        });
      });
  };

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Create Account</Text>

      <StatusBanner banner={banner} />

      <TextInput
        style={styles.authInput}
        placeholder="Username"
        placeholderTextColor="darkgray"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.authInput}
        placeholder="Password"
        placeholderTextColor="darkgray"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={true}
      />

      <TextInput
        style={styles.authInput}
        placeholder="Email"
        placeholderTextColor="darkgray"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.authInput}
        placeholder="Phone"
        placeholderTextColor="darkgray"
        value={phone}
        onChangeText={setPhone}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.btn} onPress={handleRegister}>
        <Text style={styles.btnText}>SIGN UP & ENTER</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, styles.btnMuted]}
        onPress={goBack}
      >
        <Text style={styles.btnText}>BACK TO LOGIN</Text>
      </TouchableOpacity>
    </View>
  );
}
function BrowseScreen({ onSelectItem }) {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [maxPrice, setMaxPrice] = useState('');
    const [maxDist, setMaxDist] = useState('');
  
    const loadItems = () => {
      const options = {
        method: 'GET',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY
        }
      };
  
      fetch(LISTINGS_URL, options)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setItems(data);
        })
        .catch((err) => console.error(err));
    };
  
    useEffect(() => {
      loadItems();
    }, []);
  
    const filtered = items.filter((i) =>
      (!search || (i.title && i.title.toLowerCase().includes(search.toLowerCase()))) &&
      (category === 'All' || i.category === category) &&
      (!maxPrice || Number(i.price) <= Number(maxPrice)) &&
      (!maxDist || Number(i.distance || 0) <= Number(maxDist))
    );
  
    return (
      <View style={styles.body}>
        <Text style={styles.header}>CampusCart</Text>
  
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Search"
            placeholderTextColor="darkgray"
            value={search}
            onChangeText={setSearch}
          />
  
          <View style={styles.rowBetween}>
            {['All', 'Books', 'Laptops', 'Furniture'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, category === cat && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={category === cat ? styles.chipTextActive : styles.chipText}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
  
          <View style={styles.rowBetween}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Max Price"
              placeholderTextColor="darkgray"
              value={maxPrice}
              onChangeText={setMaxPrice}
              keyboardType="numeric"
            />
  
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Max Distance"
              placeholderTextColor="darkgray"
              value={maxDist}
              onChangeText={setMaxDist}
              keyboardType="numeric"
            />
  
            <TouchableOpacity style={styles.smallBtn} onPress={loadItems}>
              <Text style={styles.smallBtnText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>
  
        <FlatList
          data={filtered}
          keyExtractor={(item, index) => item._id || index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => onSelectItem(item)}
            >
              <Image
                style={styles.thumb}
                source={{
                  uri: item.imageUrl || 'https://via.placeholder.com/150'
                }}
              />
  
              <View style={{ flex: 1 }}>
                <Text style={styles.bold}>
                  {item.title} - {item.price} SAR
                </Text>
  
                <Text style={styles.subText}>
                  {item.category} | {item.condition} | {item.distance || 0} km
                </Text>
  
                <Text style={item.status === 'Sold' ? styles.statusSoldText : styles.statusAvailText}>
                  {item.status}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }
  
  // ==========================================
  // Post and Edit Listing Screen
  // ==========================================
  
  function PostScreen({ user, editItem, clearEdit }) {
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('Books');
    const [condition, setCondition] = useState('Good');
    const [distance, setDistance] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [banner, setBanner] = useState(null);
  
    useEffect(() => {
      if (editItem) {
        setTitle(editItem.title);
        setPrice(String(editItem.price));
        setCategory(editItem.category || 'Books');
        setCondition(editItem.condition || 'Good');
        setDistance(String(editItem.distance));
        setImageUrl(editItem.imageUrl || '');
      } else {
        setTitle('');
        setPrice('');
        setCategory('Books');
        setCondition('Good');
        setDistance('');
        setImageUrl('');
      }
    }, [editItem]);
  
    const attachSamplePhoto = () => {
      setImageUrl('');
      setBanner({ text: 'Photo attached', type: 'info' });
    };
  
    const setCampusLocation = () => {
      setDistance('10');
      setBanner({ text: 'Campus location set (1-10 km)', type: 'info' });
    };
  
    const saveListing = () => {
      if (!title || !price) {
        setBanner({ text: 'Please enter title and price', type: 'error' });
        return;
      }
  
      const options = {
        method: editItem ? 'PUT' : 'POST',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          title,
          price: Number(price),
          category,
          condition,
          distance: Number(distance),
          imageUrl: imageUrl.trim() || 'https://via.placeholder.com/150',
          sellerEmail: user.email,
          status: editItem ? editItem.status : 'Available'
        })
      };
  
      const url = editItem
        ? LISTINGS_URL + '/' + editItem._id
        : LISTINGS_URL;
  
      fetch(url, options)
        .then((res) => {
          if (!res.ok) {
            setBanner({
              text: 'Error saving item (HTTP ' + res.status + ')',
              type: 'error'
            });
            return null;
          }
          return res.json();
        })
        .then((saved) => {
          if (!saved) return;
  
          setBanner({
            text: editItem
              ? 'Item Updated Successfully'
              : 'Item Added Successfully',
            type: 'success'
          });
  
          setTitle('');
          setPrice('');
          setImageUrl('');
  
          if (clearEdit) clearEdit();
        })
        .catch((err) => {
          console.error(err);
          setBanner({
            text: 'Network error while saving',
            type: 'error'
          });
        });
    };
  
    return (
      <ScrollView style={styles.body}>
        <Text style={styles.header}>
          {editItem ? 'Edit Item' : 'Add Item'}
        </Text>
  
        <View style={styles.card}>
          <StatusBanner banner={banner} />
  
          <TextInput
            style={styles.input}
            placeholder="Title"
            placeholderTextColor="darkgray"
            value={title}
            onChangeText={setTitle}
          />
  
          <TextInput
            style={styles.input}
            placeholder="Price"
            placeholderTextColor="darkgray"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />
  
          <Text style={styles.label}>Category</Text>
  
          <View style={styles.rowBetween}>
            {['Books', 'Laptops', 'Furniture'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, category === cat && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={category === cat ? styles.chipTextActive : styles.chipText}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
  
          <Text style={styles.label}>Condition</Text>
  
          <View style={styles.rowBetween}>
            {['New', 'Like New', 'Good'].map((cond) => (
              <TouchableOpacity
                key={cond}
                style={[styles.chip, condition === cond && styles.chipActive]}
                onPress={() => setCondition(cond)}
              >
                <Text style={condition === cond ? styles.chipTextActive : styles.chipText}>
                  {cond}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
  
          <TextInput
            style={styles.input}
            placeholder="Distance"
            placeholderTextColor="darkgray"
            value={distance}
            onChangeText={setDistance}
            keyboardType="numeric"
          />
  
          <TextInput
            style={styles.input}
            placeholder="Image URL"
            placeholderTextColor="darkgray"
            value={imageUrl}
            onChangeText={setImageUrl}
            autoCapitalize="none"
          />
  
          <View style={styles.rowBetween}>
            <TouchableOpacity
              style={[styles.smallBtn, { flex: 1, marginRight: 4 }]}
              onPress={attachSamplePhoto}
            >
              <Text style={styles.smallBtnText}>Add Photo</Text>
            </TouchableOpacity>
  
            <TouchableOpacity
              style={[styles.smallBtn, { flex: 1, marginLeft: 4 }]}
              onPress={setCampusLocation}
            >
              <Text style={styles.smallBtnText}>Campus GPS</Text>
            </TouchableOpacity>
          </View>
  
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.preview} />
          ) : null}
  
          <TouchableOpacity
            style={[styles.btn, styles.btnGreen]}
            onPress={saveListing}
          >
            <Text style={styles.btnText}>
              {editItem ? 'UPDATE' : 'PUBLISH'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }
  
  // ==========================================
  // Item Details Screen
  // ==========================================
  
  function DetailsScreen({ item, user, onBack, onOpenChat }) {
    const [offer, setOffer] = useState('');
    const [banner, setBanner] = useState(null);
  
    const submitOrder = (type, priceVal) => {
      if (!priceVal) {
        setBanner({ text: 'Please enter a valid price', type: 'error' });
        return;
      }
  
      const options = {
        method: 'POST',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          listingId: item._id,
          listingTitle: item.title,
          offerPrice: Number(priceVal),
          orderType: type,
          buyerEmail: user.email,
          sellerEmail: item.sellerEmail,
          status: 'Pending'
        })
      };
  
      fetch(ORDERS_URL, options)
        .then((res) => res.json())
        .then(() => {
          setBanner({
            text: type + ' Sent Successfully',
            type: 'success'
          });
        })
        .catch((err) => {
          console.error(err);
          setBanner({ text: 'Error sending request', type: 'error' });
        });
    };
  
    return (
      <ScrollView style={styles.body}>
        <Text style={styles.header}>Item Details</Text>
  
        <View style={styles.card}>
          <TouchableOpacity
            style={[styles.smallBtn, { alignSelf: 'flex-start', marginBottom: 8 }]}
            onPress={onBack}
          >
            <Text style={styles.smallBtnText}>Back</Text>
          </TouchableOpacity>
  
          <StatusBanner banner={banner} />
  
          <Image
            source={{
              uri: item.imageUrl || 'https://via.placeholder.com/300'
            }}
            style={styles.preview}
          />
  
          <Text style={styles.itemTitle}>{item.title}</Text>
  
          <Text style={styles.subText}>
            Price: {item.price} SAR | {item.category} | {item.condition}
          </Text>
  
          <Text style={styles.subText}>
            Distance: {item.distance || 0} km | Seller: {item.sellerEmail}
          </Text>
  
          <Text
            style={[
              item.status === 'Sold'
                ? styles.statusSoldText
                : styles.statusAvailText,
              { marginTop: 4 }
            ]}
          >
            Status: {item.status}
          </Text>
  
          {item.sellerEmail !== user.email && item.status === 'Available' ? (
            <View style={{ marginTop: 10 }}>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => submitOrder('Direct Buy', item.price)}
              >
                <Text style={styles.btnText}>
                  BUY NOW ({item.price} SAR)
                </Text>
              </TouchableOpacity>
  
              <TextInput
                style={styles.input}
                placeholder="Offer Price"
                placeholderTextColor="darkgray"
                value={offer}
                onChangeText={setOffer}
                keyboardType="numeric"
              />
  
              <TouchableOpacity
                style={[styles.btn, styles.btnSecondary]}
                onPress={() => submitOrder('Offer', offer)}
              >
                <Text style={styles.btnText}>MAKE OFFER</Text>
              </TouchableOpacity>
  
              <TouchableOpacity
                style={[styles.btn, styles.btnGreen]}
                onPress={() => onOpenChat(item, item.sellerEmail)}
              >
                <Text style={styles.btnText}>CHAT / NEGOTIATE</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </ScrollView>
    );
  }
  
  // ==========================================
  // Chat Screen
  // ==========================================
  
  function ChatScreen({ item, user, otherEmail, onBack }) {
    const [msgs, setMsgs] = useState([]);
    const [text, setText] = useState('');
    const [banner, setBanner] = useState(null);
  
    const chatKey = item._id || item.title;
  
    const loadMsgs = () => {
      const options = {
        method: 'GET',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY
        }
      };
  
      fetch(MESSAGES_URL, options)
        .then((res) => {
          if (!res.ok) {
            setBanner({
              text: 'Error loading chat (HTTP ' + res.status + ')',
              type: 'error'
            });
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) {
            const filtered = data.filter(
              (m) =>
                m.listingId === chatKey ||
                (item._id && m.listingId === item._id) ||
                (item.title && m.listingId === item.title)
            );
  
            setMsgs(filtered);
          }
        })
        .catch((err) => {
          console.error(err);
          setBanner({ text: 'Connection error', type: 'error' });
        });
    };
  
    useEffect(() => {
      loadMsgs();
  
      const timer = setInterval(() => {
        loadMsgs();
      }, 4000);
  
      return () => clearInterval(timer);
    }, []);
  
    const sendMsg = () => {
      if (!text.trim()) return;
  
      setBanner({ text: 'Sending...', type: 'info' });
  
      const options = {
        method: 'POST',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          listingId: chatKey,
          senderEmail: user.email,
          receiverEmail: otherEmail || 'student@ju.edu.sa',
          messageText: text.trim()
        })
      };
  
      fetch(MESSAGES_URL, options)
        .then((res) => {
          if (!res.ok) {
            setBanner({
              text: 'Failed to send (HTTP ' + res.status + ')',
              type: 'error'
            });
            return null;
          }
          return res.json();
        })
        .then((saved) => {
          if (saved) {
            setBanner(null);
            setText('');
            loadMsgs();
          }
        })
        .catch((err) => {
          console.error(err);
          setBanner({ text: 'Network error', type: 'error' });
        });
    };
  
    return (
      <View style={styles.body}>
        <Text style={styles.header}>Chat: {item.title}</Text>
  
        <View style={[styles.rowBetween, { paddingHorizontal: 8 }]}>
          <TouchableOpacity style={styles.smallBtn} onPress={onBack}>
            <Text style={styles.smallBtnText}>Back</Text>
          </TouchableOpacity>
  
          <TouchableOpacity style={styles.smallBtn} onPress={loadMsgs}>
            <Text style={styles.smallBtnText}>Refresh</Text>
          </TouchableOpacity>
        </View>
  
        <StatusBanner banner={banner} />
  
        <FlatList
          data={msgs}
          keyExtractor={(m, i) => m._id || i.toString()}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No messages yet</Text>
          }
          renderItem={({ item: m }) => {
            const isMe = m.senderEmail === user.email;
  
            return (
              <View
                style={[
                  styles.card,
                  isMe ? styles.myMsgBubble : styles.otherMsgBubble
                ]}
              >
                <Text style={styles.bold}>
                  {isMe ? 'You' : m.senderEmail}
                </Text>
  
                <Text style={styles.msgBody}>{m.messageText}</Text>
              </View>
            );
          }}
        />
  
        <View style={[styles.rowBetween, { padding: 6 }]}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Message"
            placeholderTextColor="darkgray"
            value={text}
            onChangeText={setText}
          />
  
          <TouchableOpacity style={styles.smallBtn} onPress={sendMsg}>
            <Text style={styles.smallBtnText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  // ==========================================
// My Shop Screen
// ==========================================

function MyShopScreen({ user, onEdit, onOpenChat, onLogout }) {
    const [myItems, setMyItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [banner, setBanner] = useState(null);
  
    const loadAll = () => {
      const options = {
        method: 'GET',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY
        }
      };
  
      fetch(LISTINGS_URL, options)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setMyItems(data.filter((i) => i.sellerEmail === user.email));
          }
        });
  
      fetch(ORDERS_URL, options)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setOrders(
              data.filter(
                (o) => o.buyerEmail === user.email || o.sellerEmail === user.email
              )
            );
          }
        });
    };
  
    useEffect(() => {
      loadAll();
    }, []);
  
    const markSold = (item) => {
      const putOpts = {
        method: 'PUT',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({ ...item, status: 'Sold' })
      };
  
      fetch(LISTINGS_URL + '/' + item._id, putOpts)
        .then(() => {
          const postOpts = {
            method: 'POST',
            headers: {
              'cache-control': 'no-cache',
              'x-apikey': API_KEY,
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              listingId: item._id,
              listingTitle: item.title,
              offerPrice: item.price,
              orderType: 'Completed Sale',
              buyerEmail: 'Student',
              sellerEmail: user.email,
              status: 'Sold'
            })
          };
  
          return fetch(ORDERS_URL, postOpts);
        })
        .then(() => {
          setBanner({ text: 'Item Marked as Sold', type: 'sold' });
          loadAll();
        });
    };
  
    const deleteItem = (id) => {
      const delOpts = {
        method: 'DELETE',
        headers: {
          'cache-control': 'no-cache',
          'x-apikey': API_KEY
        }
      };
  
      fetch(LISTINGS_URL + '/' + id, delOpts).then(() => {
        setBanner({ text: 'Item Deleted', type: 'delete' });
        loadAll();
      });
    };
  
    const logout = () => {
      AsyncStorage.removeItem('loginState');
      onLogout();
    };
  
    return (
      <ScrollView style={styles.body}>
        <Text style={styles.header}>My Shop</Text>
  
        <View style={[styles.rowBetween, { paddingHorizontal: 8, marginTop: 8 }]}>
          <TouchableOpacity style={styles.smallBtn} onPress={loadAll}>
            <Text style={styles.smallBtnText}>Refresh</Text>
          </TouchableOpacity>
  
          <TouchableOpacity
            style={[styles.smallBtn, styles.btnRed]}
            onPress={logout}
          >
            <Text style={styles.smallBtnText}>Logout</Text>
          </TouchableOpacity>
        </View>
  
        <StatusBanner banner={banner} />
  
        <Text style={styles.sectionTitle}>My Listings</Text>
  
        {myItems.map((item) => (
          <View key={item._id} style={styles.card}>
            <Text style={styles.bold}>
              {item.title} - {item.price} SAR
            </Text>
  
            <Text
              style={
                item.status === 'Sold'
                  ? styles.statusSoldText
                  : styles.statusAvailText
              }
            >
              Status: {item.status}
            </Text>
  
            <View style={[styles.rowBetween, { marginTop: 8 }]}>
              <TouchableOpacity
                style={[styles.smallBtn, styles.btnSecondary]}
                onPress={() => onEdit(item)}
              >
                <Text style={styles.smallBtnText}>Edit</Text>
              </TouchableOpacity>
  
              {item.status === 'Available' ? (
                <TouchableOpacity
                  style={[styles.smallBtn, styles.btnBlue]}
                  onPress={() => markSold(item)}
                >
                  <Text style={styles.smallBtnText}>Sold</Text>
                </TouchableOpacity>
              ) : null}
  
              <TouchableOpacity
                style={[styles.smallBtn, styles.btnRed]}
                onPress={() => deleteItem(item._id)}
              >
                <Text style={styles.smallBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
  
        <Text style={styles.sectionTitle}>Offers & History</Text>
  
        {orders.map((o) => (
          <View key={o._id} style={styles.card}>
            <Text style={styles.bold}>
              {o.listingTitle} ({o.orderType})
            </Text>
  
            <Text style={styles.subText}>
              Price: {o.offerPrice} SAR | Status: {o.status}
            </Text>
  
            <Text style={styles.subText}>
              Buyer: {o.buyerEmail}
            </Text>
  
            <TouchableOpacity
              style={[
                styles.smallBtn,
                { alignSelf: 'flex-start', marginTop: 6 }
              ]}
              onPress={() =>
                onOpenChat(
                  { _id: o.listingId, title: o.listingTitle },
                  o.buyerEmail === user.email ? o.sellerEmail : o.buyerEmail
                )
              }
            >
              <Text style={styles.smallBtnText}>Chat</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    );
  }
  
  // ==========================================
  // Main App
  // ==========================================
  
  export default function App() {
    const [user, setUser] = useState(null);
    const [screen, setScreen] = useState('Login');
    const [tab, setTab] = useState('Browse');
    const [selectedItem, setSelectedItem] = useState(null);
    const [editItem, setEditItem] = useState(null);
    const [chatData, setChatData] = useState(null);
  
    if (!user) {
      if (screen === 'Register') {
        return (
          <RegisterScreen
            onRegisterSuccess={(newUser) => {
              setUser(newUser);
              setScreen('Main');
            }}
            goBack={() => setScreen('Login')}
          />
        );
      }
  
      return (
        <LoginScreen
          onLoginSuccess={(loggedUser) => {
            setUser(loggedUser);
            setScreen('Main');
          }}
          goToRegister={() => setScreen('Register')}
        />
      );
    }
  
    if (screen === 'Details' && selectedItem) {
      return (
        <DetailsScreen
          item={selectedItem}
          user={user}
          onBack={() => setScreen('Main')}
          onOpenChat={(item, otherEmail) => {
            setChatData({ item, otherEmail });
            setScreen('Chat');
          }}
        />
      );
    }
  
    if (screen === 'Chat' && chatData) {
      return (
        <ChatScreen
          item={chatData.item}
          user={user}
          otherEmail={chatData.otherEmail}
          onBack={() => setScreen('Main')}
        />
      );
    }
  
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'Browse' ? (
            <BrowseScreen
              onSelectItem={(item) => {
                setSelectedItem(item);
                setScreen('Details');
              }}
            />
          ) : null}
  
          {tab === 'Post' ? (
            <PostScreen
              user={user}
              editItem={editItem}
              clearEdit={() => setEditItem(null)}
            />
          ) : null}
  
          {tab === 'MyShop' ? (
            <MyShopScreen
              user={user}
              onEdit={(item) => {
                setEditItem(item);
                setTab('Post');
              }}
              onOpenChat={(item, otherEmail) => {
                setChatData({ item, otherEmail });
                setScreen('Chat');
              }}
              onLogout={() => {
                setUser(null);
                setScreen('Login');
              }}
            />
          ) : null}
        </View>
  
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => {
              setEditItem(null);
              setTab('Browse');
            }}
          >
            <Ionicons
              name="search"
              size={22}
              color={tab === 'Browse' ? 'steelblue' : 'gray'}
            />
            <Text
              style={{
                color: tab === 'Browse' ? 'steelblue' : 'gray',
                fontSize: 12,
                fontWeight: '600'
              }}
            >
              Browse
            </Text>
          </TouchableOpacity>
  
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => {
              setEditItem(null);
              setTab('Post');
            }}
          >
            <Ionicons
              name="add-circle"
              size={22}
              color={tab === 'Post' ? 'steelblue' : 'gray'}
            />
            <Text
              style={{
                color: tab === 'Post' ? 'steelblue' : 'gray',
                fontSize: 12,
                fontWeight: '600'
              }}
            >
              Post
            </Text>
          </TouchableOpacity>
  
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => {
              setEditItem(null);
              setTab('MyShop');
            }}
          >
            <Ionicons
              name="person"
              size={22}
              color={tab === 'MyShop' ? 'steelblue' : 'gray'}
            />
            <Text
              style={{
                color: tab === 'MyShop' ? 'steelblue' : 'gray',
                fontSize: 12,
                fontWeight: '600'
              }}
            >
              MyShop
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  // ==========================================
  // Styles
  // ==========================================
  
  const styles = StyleSheet.create({
    body: {
      flex: 1,
      marginTop: Constants.statusBarHeight,
      backgroundColor: 'whitesmoke'
    },
  
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'whitesmoke',
      padding: 20
    },
  
    header: {
      color: 'white',
      backgroundColor: 'steelblue',
      fontSize: 19,
      fontWeight: 'bold',
      padding: 14,
      textAlign: 'center'
    },
  
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'darkslategray',
      marginBottom: 16
    },
  
    itemTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: 'darkslategray',
      marginBottom: 6
    },
  
    sectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: 'darkslategray',
      marginHorizontal: 10,
      marginTop: 12,
      marginBottom: 4
    },
  
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: 'slategray',
      marginTop: 6,
      marginLeft: 4
    },
  
    subText: {
      fontSize: 13,
      color: 'slategray',
      marginTop: 2
    },
  
    emptyText: {
      textAlign: 'center',
      marginTop: 24,
      color: 'darkgray'
    },
  
    bannerBase: {
      padding: 10,
      borderRadius: 8,
      marginVertical: 8,
      width: '92%',
      alignSelf: 'center',
      borderWidth: 1
    },
  
    bannerTextBase: {
      textAlign: 'center',
      fontWeight: '600',
      fontSize: 13
    },
  
    bannerSuccess: {
      backgroundColor: 'mintcream',
      borderColor: 'seagreen'
    },
  
    bannerSuccessText: {
      color: 'seagreen'
    },
  
    bannerDelete: {
      backgroundColor: 'mistyrose',
      borderColor: 'indianred'
    },
  
    bannerDeleteText: {
      color: 'firebrick'
    },
  
    bannerSold: {
      backgroundColor: 'aliceblue',
      borderColor: 'royalblue'
    },
  
    bannerSoldText: {
      color: 'royalblue'
    },
  
    bannerInfo: {
      backgroundColor: 'aliceblue',
      borderColor: 'lightgray'
    },
  
    bannerInfoText: {
      color: 'darkslategray'
    },
  
    statusAvailText: {
      fontSize: 13,
      fontWeight: 'bold',
      color: 'seagreen',
      marginTop: 2
    },
  
    statusSoldText: {
      fontSize: 13,
      fontWeight: 'bold',
      color: 'royalblue',
      marginTop: 2
    },
  
    authInput: {
      width: '92%',
      height: 44,
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: 'lightgray',
      borderRadius: 8,
      paddingHorizontal: 12,
      marginVertical: 6,
      color: 'darkslategray'
    },
  
    input: {
      height: 40,
      borderWidth: 1,
      borderColor: 'lightgray',
      backgroundColor: 'white',
      borderRadius: 8,
      margin: 4,
      paddingHorizontal: 10,
      color: 'darkslategray'
    },
  
    card: {
      backgroundColor: 'white',
      margin: 8,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'gainsboro'
    },
  
    row: {
      flexDirection: 'row',
      backgroundColor: 'white',
      alignItems: 'center',
      marginHorizontal: 8,
      marginVertical: 4,
      padding: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'gainsboro'
    },
  
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      marginVertical: 4
    },
  
    thumb: {
      width: 58,
      height: 58,
      borderRadius: 8,
      marginRight: 12,
      backgroundColor: 'gainsboro'
    },
  
    preview: {
      width: 180,
      height: 180,
      borderRadius: 10,
      alignSelf: 'center',
      marginVertical: 10
    },
  
    bold: {
      fontWeight: 'bold',
      fontSize: 15,
      color: 'darkslategray'
    },
  
    btn: {
      backgroundColor: 'steelblue',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      marginVertical: 6,
      width: '92%',
      alignSelf: 'center'
    },
  
    btnSecondary: {
      backgroundColor: 'slategray'
    },
  
    btnMuted: {
      backgroundColor: 'lightslategray'
    },
  
    btnGreen: {
      backgroundColor: 'seagreen'
    },
  
    btnBlue: {
      backgroundColor: 'royalblue'
    },
  
    btnRed: {
      backgroundColor: 'indianred'
    },
  
    btnText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 14
    },
  
    smallBtn: {
      backgroundColor: 'steelblue',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 6,
      alignItems: 'center'
    },
  
    smallBtnText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 13
    },
  
    chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'lightgray',
      backgroundColor: 'whitesmoke'
    },
  
    chipActive: {
      backgroundColor: 'steelblue',
      borderColor: 'steelblue'
    },
  
    chipText: {
      color: 'darkslategray',
      fontSize: 12
    },
  
    chipTextActive: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 12
    },
  
    myMsgBubble: {
      backgroundColor: 'aliceblue',
      borderColor: 'lightblue',
      alignSelf: 'flex-end',
      width: '78%'
    },
  
    otherMsgBubble: {
      backgroundColor: 'white',
      borderColor: 'gainsboro',
      alignSelf: 'flex-start',
      width: '78%'
    },
  
    msgBody: {
      color: 'darkslategray',
      marginTop: 3
    },
  
    tabBar: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: 'white',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: 'gainsboro'
    },
  
    tabItem: {
      alignItems: 'center'
    }
  });