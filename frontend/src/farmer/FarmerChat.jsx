import React from 'react';
import ChatCenter from '../components/ChatCenter';
import * as farmerService from '../services/farmerService';

const api = {
  getConversations: farmerService.getFarmerConversations,
  getMessages: farmerService.getFarmerMessages,
  sendMessage: farmerService.sendFarmerMessage,
};

export default function FarmerChat() {
  return <ChatCenter api={api} role="FARMER" />;
}
