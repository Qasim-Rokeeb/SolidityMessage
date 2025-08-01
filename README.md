# Message Board dApp

A decentralized message board where users can post messages and like others' messages, all stored permanently on the Base Sepolia blockchain.

## Features

- 📝 Post messages up to 280 characters
- ❤️ Like messages from other users
- ⏰ Timestamps for all messages
- 🔒 Immutable storage on blockchain
- 📱 Responsive design with Tailwind CSS
- 🔄 Real-time updates via smart contract events

## Tech Stack

- **Smart Contract**: Solidity ^0.8.19
- **Frontend**: React 18+ with hooks
- **Styling**: Tailwind CSS
- **Blockchain**: Base Sepolia testnet
- **Web3**: ethers.js v6
- **Icons**: Lucide React

## Quick Start

### 1. Deploy Smart Contract

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create a new file `MessageBoard.sol`
3. Copy and paste the Solidity contract code
4. Compile with Solidity ^0.8.19
5. Deploy to Base Sepolia network:
   - **Network**: Base Sepolia
   - **RPC URL**: `https://sepolia.base.org`
   - **Chain ID**: 84532
6. Copy the deployed contract address

### 2. Setup Frontend

1. **Install dependencies**:
```bash
npm install ethers lucide-react
```

2. **Update contract address**:
   - Open `MessageBoard.jsx`
   - Replace `YOUR_CONTRACT_ADDRESS_HERE` with your deployed contract address

3. **Setup Tailwind CSS** (if not already configured):
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

4. **Configure `tailwind.config.js`**:
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

5. **Add Tailwind to your CSS**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3. MetaMask Setup

1. Install [MetaMask browser extension](https://metamask.io)
2. Add Base Sepolia network:
   - **Network Name**: Base Sepolia
   - **RPC URL**: `https://sepolia.base.org`
   - **Chain ID**: 84532
   - **Currency Symbol**: ETH
   - **Block Explorer**: `https://sepolia.basescan.org`

3. Get test ETH from [Base Sepolia faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet)

### 4. Run the dApp

```bash
npm start
```

## Smart Contract Functions

### Core Functions

- `postMessage(string memory _content)`: Post a new message
- `likeMessage(uint256 _messageId)`: Like a message (once per address)
- `getLatestMessages(uint256 _count)`: Get recent messages
- `getTotalMessages()`: Get total message count

### View Functions

- `getMessage(uint256 _messageId)`: Get specific message
- `getMessages(uint256 _start, uint256 _count)`: Get messages in range
- `hasUserLiked(uint256 _messageId, address _user)`: Check if user liked message

## Frontend Components

### Main Features

1. **Wallet Connection**: Connect MetaMask wallet
2. **Message Posting**: Create new messages with character limit
3. **Message Feed**: Display messages with timestamps and likes
4. **Like System**: Like others' messages (not your own)
5. **Real-time Updates**: Listen to contract events

### UI Components

- Responsive design for mobile and desktop
- Loading states and transaction feedback
- Error handling and user notifications
- Gradient backgrounds and modern styling
- Icon integration with Lucide React

## Contract Details

### Storage

- `messages`: Mapping of message ID to Message struct
- `hasLiked`: Nested mapping tracking who liked which message
- `messageCount`: Total number of messages

### Events

- `MessagePosted`: Emitted when new message is posted
- `MessageLiked`: Emitted when message receives a like

### Security Features

- Message length validation (1-280 characters)
- Prevent liking own messages
- Prevent double-liking
- Access control and input validation

## Testing Checklist

### Smart Contract Testing

- [ ] Deploy contract successfully
- [ ] Post messages with various lengths
- [ ] Like messages from different accounts
- [ ] Test edge cases (empty messages, too long messages)
- [ ] Verify events are emitted correctly

### Frontend Testing

- [ ] Wallet connection works
- [ ] Message posting updates UI
- [ ] Like functionality works
- [ ] Real-time updates display
- [ ] Responsive on mobile devices
- [ ] Error states handled gracefully

## Gas Optimization

- Efficient struct packing
- Minimal storage reads/writes
- Event indexing for efficient queries
- Batch operations where possible

## Security Considerations

- Input validation on all functions
- Access control for sensitive operations
- Protection against common attack vectors
- Safe external call patterns

## Deployment Networks

### Base Sepolia (Testnet)
- **RPC**: `https://sepolia.base.org`
- **Chain ID**: 84532
- **Explorer**: `https://sepolia.basescan.org`
- **Faucet**: Bridge from Ethereum Sepolia

### Base Mainnet (Production)
- **RPC**: `https://mainnet.base.org`
- **Chain ID**: 8453
- **Explorer**: `https://basescan.org`

## Troubleshooting

### Common Issues

1. **MetaMask not connecting**:
   - Ensure MetaMask is installed and unlocked
   - Check network configuration
   - Refresh page and try again

2. **Transaction failing**:
   - Check gas fees and limits
   - Verify contract address is correct
   - Ensure sufficient ETH balance

3. **Messages not loading**:
   - Verify contract is deployed correctly
   - Check console for errors
   - Ensure network matches deployment

### Debug Tips

- Use browser developer tools console
- Check transaction status on BaseScan
- Verify contract ABI matches deployment
- Test with small amounts first

## Future Enhancements

- [ ] Message threads and replies
- [ ] User profiles and avatars
- [ ] Message search functionality
- [ ] Pin important messages
- [ ] Moderation tools
- [ ] IPFS integration for media
- [ ] Token-based rewards system

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues and questions:
- Check the troubleshooting section
- Review contract on BaseScan
- Open an issue in the repository

---
