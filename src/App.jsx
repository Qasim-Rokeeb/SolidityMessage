import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { MessageCircle, Heart, Clock, User, Send, Loader, AlertCircle } from 'lucide-react';

const MessageBoard = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState('');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [totalMessages, setTotalMessages] = useState(0);

  // Contract configuration for Base Sepolia
  const CONTRACT_ADDRESS = "0x2CEb7c18bE7FA3597FAac68Bb88f3a72bed5D692"; // Replace with your deployed contract address
  const CONTRACT_ABI = [
    "function postMessage(string memory _content) external",
    "function likeMessage(uint256 _messageId) external",
    "function getLatestMessages(uint256 _count) external view returns (tuple(uint256 id, address author, string content, uint256 timestamp, uint256 likes)[])",
    "function getTotalMessages() external view returns (uint256)",
    "function hasUserLiked(uint256 _messageId, address _user) external view returns (bool)",
    "event MessagePosted(uint256 indexed messageId, address indexed author, string content, uint256 timestamp)",
    "event MessageLiked(uint256 indexed messageId, address indexed liker, uint256 totalLikes)"
  ];

  useEffect(() => {
    initializeProvider();
  }, []);

  useEffect(() => {
    if (contract) {
      loadMessages();
      loadTotalMessages();
      setupEventListeners();
    }
  }, [contract]);

  const initializeProvider = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);
        
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await connectWallet();
        }
      } catch (error) {
        setError('Failed to initialize provider');
      }
    } else {
      setError('Please install MetaMask');
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      setSigner(signer);
      setAccount(address);
      
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setContract(contractInstance);
      
      setError('');
    } catch (error) {
      setError('Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const latestMessages = await contract.getLatestMessages(20);
      
      const formattedMessages = await Promise.all(
        latestMessages.map(async (msg, index) => {
          const hasLiked = account ? await contract.hasUserLiked(msg.id, account) : false;
          return {
            id: Number(msg.id),
            author: msg.author,
            content: msg.content,
            timestamp: Number(msg.timestamp),
            likes: Number(msg.likes),
            hasLiked
          };
        })
      );
      
      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const loadTotalMessages = async () => {
    try {
      const total = await contract.getTotalMessages();
      setTotalMessages(Number(total));
    } catch (error) {
      console.error('Error loading total messages:', error);
    }
  };

  const setupEventListeners = () => {
    contract.on('MessagePosted', (messageId, author, content, timestamp) => {
      loadMessages();
      loadTotalMessages();
    });

    contract.on('MessageLiked', (messageId, liker, totalLikes) => {
      loadMessages();
    });
  };

  const postMessage = async () => {
    if (!newMessage.trim()) return;
    
    try {
      setLoading(true);
      setError('');
      
      const tx = await contract.postMessage(newMessage);
      setTxHash(tx.hash);
      
      await tx.wait();
      
      setNewMessage('');
      setTxHash('');
    } catch (error) {
      setError(error.reason || 'Failed to post message');
    } finally {
      setLoading(false);
    }
  };

  const likeMessage = async (messageId) => {
    try {
      setLoading(true);
      setError('');
      
      const tx = await contract.likeMessage(messageId);
      await tx.wait();
    } catch (error) {
      setError(error.reason || 'Failed to like message');
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const isOwnMessage = (author) => {
    return account && author.toLowerCase() === account.toLowerCase();
  };

  if (!window.ethereum) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">MetaMask Required</h2>
          <p className="text-gray-600">Please install MetaMask to use this dApp</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageCircle className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Message Board</h1>
                <p className="text-gray-600">{totalMessages} messages on-chain</p>
              </div>
            </div>
            
            {!account ? (
              <button
                onClick={connectWallet}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Connect Wallet'}
              </button>
            ) : (
              <div className="text-right">
                <div className="text-sm text-gray-600">Connected</div>
                <div className="font-mono text-sm bg-gray-100 px-3 py-1 rounded">
                  {formatAddress(account)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Transaction Hash */}
        {txHash && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <Loader className="w-5 h-5 text-blue-500 animate-spin" />
              <span className="text-blue-700">Transaction pending...</span>
              <a
                href={`https://sepolia.basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-mono text-sm"
              >
                {formatAddress(txHash)}
              </a>
            </div>
          </div>
        )}

        {/* Post Message */}
        {account && (
          <div className="bg-white rounded-lg shadow-xl p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Post a Message</h2>
            <div className="space-y-4">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="What's on your mind? (max 280 characters)"
                className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                maxLength={280}
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {newMessage.length}/280 characters
                </span>
                <button
                  onClick={postMessage}
                  disabled={loading || !newMessage.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  {loading ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  <span>Post Message</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Messages List */}
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white rounded-lg shadow-xl p-8 text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No messages yet</h3>
              <p className="text-gray-600">Be the first to post a message!</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="bg-white rounded-lg shadow-xl p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-mono text-sm text-gray-600">
                        {formatAddress(message.author)}
                        {isOwnMessage(message.author) && (
                          <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimestamp(message.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">#{message.id}</span>
                </div>
                
                <p className="text-gray-900 mb-4 leading-relaxed">{message.content}</p>
                
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => likeMessage(message.id)}
                    disabled={loading || !account || message.hasLiked || isOwnMessage(message.author)}
                    className={`flex items-center space-x-2 px-3 py-1 rounded-lg transition-colors ${
                      message.hasLiked
                        ? 'bg-red-100 text-red-600'
                        : 'hover:bg-gray-100 text-gray-600'
                    } ${
                      !account || isOwnMessage(message.author)
                        ? 'opacity-50 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${message.hasLiked ? 'fill-current' : ''}`} />
                    <span>{message.likes}</span>
                  </button>
                  
                  {isOwnMessage(message.author) && (
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      Your message
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>Messages are stored permanently on Base Sepolia testnet</p>
          <p className="mt-1">
            View on{' '}
            <a
              href="https://sepolia.basescan.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              BaseScan
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default MessageBoard;