import React from 'react';
import BirthdayBuilder from '../occasions/birthday/BirthdayBuilder.jsx';
import GirlfriendBuilder from '../occasions/girlfriend/GirlfriendBuilder.jsx';
import PuzzleBuilder from '../occasions/puzzle/PuzzleBuilder.jsx';
import AnniversaryBuilder from '../occasions/anniversary/AnniversaryBuilder.jsx';
import ApologyBuilder from '../occasions/apology/ApologyBuilder.jsx';
import BestFriendBuilder from '../occasions/extras/BestFriendBuilder.jsx';
import ProposalBuilder from '../occasions/extras/ProposalBuilder.jsx';

export default function Builder({
  initialOccasionId = 'birthday',
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const sharedProps = {
    theirName,
    setTheirName,
    yourName,
    setYourName,
    onSelectOccasion,
    onGoHome,
    onOpenGift,
  };

  switch (initialOccasionId) {
    case 'girlfriend':
      return <GirlfriendBuilder {...sharedProps} />;
    case 'puzzle':
      return <PuzzleBuilder {...sharedProps} />;
    case 'anniversary':
      return <AnniversaryBuilder {...sharedProps} />;
    case 'apology':
      return <ApologyBuilder {...sharedProps} />;
    case 'bestfriend':
      return <BestFriendBuilder {...sharedProps} />;
    case 'proposal':
      return <ProposalBuilder {...sharedProps} />;
    case 'birthday':
    default:
      return <BirthdayBuilder {...sharedProps} />;
  }
}
