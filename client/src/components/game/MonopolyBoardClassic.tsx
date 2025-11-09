import { GameState, MONOPOLY_BOARD, PropertySpace } from '@shared/schema';
import parkingSvg from '@assets/classic-monopoly-svg/parking.svg';
import waterWorksSvg from '@assets/classic-monopoly-svg/waterWorks.svg';
import trainSvg from '@assets/classic-monopoly-svg/train.svg';
import chanceSvg from '@assets/classic-monopoly-svg/chance.svg';
import goToJailSvg from '@assets/classic-monopoly-svg/goToJail.svg';
import chestSvg from '@assets/classic-monopoly-svg/chest.svg';
import electricSvg from '@assets/classic-monopoly-svg/electric.svg';
import monopolyLogoSvg from '@assets/classic-monopoly-svg/MonopolyLogo.svg';
import luxurySvg from '@assets/classic-monopoly-svg/luxury.svg';
import prisonerSvg from '@assets/classic-monopoly-svg/prisoner.svg';
import diamondSvg from '@assets/classic-monopoly-svg/diamond.svg';
import goSvg from '@assets/classic-monopoly-svg/go.svg';
import { Button } from '@/components/ui/button';
import { RotateCw, User } from 'lucide-react';
import { useState } from 'react';
import { getPlayerDisplayImage } from '@/lib/tokenUtils';

interface MonopolyBoardClassicProps {
  gameState: GameState;
  currentPlayerId: string | null;
  onRollDice?: () => void;
  onBuyProperty?: () => void;
  onPassProperty?: () => void;
  onEndTurn?: () => void;
  onSpaceClick?: (space: PropertySpace) => void;
}

// Define color mapping for property groups
const propertyColors: Record<string, string> = {
  brown: '#864a18',
  lightBlue: '#85929b',
  purple: '#89657f',
  orange: '#e08f60',
  red: '#ea6661',
  yellow: '#efc76f',
  green: '#90ae96',
  blue: '#60789c',
};

// Define property groups
const propertyGroups: Record<number, string> = {
  // Brown properties
  1: 'brown',
  3: 'brown',
  // Light Blue properties
  6: 'lightBlue',
  8: 'lightBlue',
  9: 'lightBlue',
  // Purple properties
  11: 'purple',
  13: 'purple',
  14: 'purple',
  // Orange properties
  16: 'orange',
  18: 'orange',
  19: 'orange',
  // Red properties
  21: 'red',
  23: 'red',
  24: 'red',
  // Yellow properties
  26: 'yellow',
  27: 'yellow',
  29: 'yellow',
  // Green properties
  31: 'green',
  32: 'green',
  34: 'green',
  // Blue properties
  37: 'blue',
  39: 'blue',
};

export function MonopolyBoardClassic({
  gameState,
  currentPlayerId,
  onRollDice,
  onBuyProperty,
  onPassProperty,
  onEndTurn,
  onSpaceClick
}: MonopolyBoardClassicProps) {
  const [rotation, setRotation] = useState(0);

  const rotateBoard = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const getRotationClass = () => {
    switch (rotation) {
      case 0: return 'stage0';
      case 90: return 'stage90';
      case 180: return 'stage180';
      case 270: return 'stage270';
      default: return 'stage0';
    }
  };

  const renderPropertyBar = (spaceIndex: number) => {
    const colorGroup = propertyGroups[spaceIndex];
    if (!colorGroup) return null;
    
    return (
      <div 
        className="property" 
        style={{ 
          borderBottom: '0.2em solid #3c2a2a',
          backgroundColor: propertyColors[colorGroup]
        }}
      />
    );
  };

  const renderPlayer = (player: any) => {
    const isCurrentPlayer = player.id === gameState.players[gameState.currentPlayerIndex]?.id;
    const playersOnSameSpace = gameState.players.filter(p => p.position === player.position && !p.isBankrupt).length;
    
    // Reduce size when multiple players on same space
    const tokenSize = playersOnSameSpace > 2 ? '1.8em' : '2.5em';
    
    const displayInfo = getPlayerDisplayImage(player);
    
    return (
      <div
        className="player-token"
        style={{
          width: tokenSize,
          height: tokenSize,
          border: isCurrentPlayer ? '3px solid #FFD700' : '2px solid rgba(255,255,255,0.3)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: playersOnSameSpace > 2 ? '0.1em' : '0.2em',
          boxShadow: isCurrentPlayer 
            ? '0 4px 12px rgba(255, 215, 0, 0.6), 0 0 20px rgba(255, 215, 0, 0.4)' 
            : '0 4px 10px rgba(0,0,0,0.5)',
          transform: isCurrentPlayer ? 'scale(1.1)' : 'scale(1)',
          transition: 'all 0.3s ease',
          position: 'relative',
          zIndex: isCurrentPlayer ? 10 : 1,
          flexShrink: 0,
          borderRadius: displayInfo.isAI ? '50%' : '8px',
          backgroundColor: displayInfo.isAI ? '#ffffff' : 'rgba(255,255,255,0.1)',
          padding: displayInfo.isAI ? '0.15em' : '0',
        }}
      >
        <img 
          src={displayInfo.image} 
          alt={player.name} 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
          }}
        />
        {isCurrentPlayer && (
          <div style={{
            position: 'absolute',
            top: '-0.3em',
            right: '-0.3em',
            width: '0.8em',
            height: '0.8em',
            borderRadius: '50%',
            backgroundColor: '#FFD700',
            border: '2px solid white',
            animation: 'pulse 2s infinite'
          }} />
        )}
      </div>
    );
  };

  const renderPlayersOnSpace = (spaceIndex: number, isCorner: boolean = false) => {
    const playersOnSpace = gameState.players.filter(p => p.position === spaceIndex && !p.isBankrupt);
    if (playersOnSpace.length === 0) return null;
    
    if (isCorner) {
      return (
        <div style={{ 
          position: 'absolute',
          bottom: '0.3em',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', 
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0.2em',
          gap: '0.1em',
          maxWidth: '90%',
          zIndex: 10
        }}>
          {playersOnSpace.map(player => renderPlayer(player))}
        </div>
      );
    }
    
    return (
      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0.2em',
        maxWidth: '100%',
        overflow: 'hidden',
        gap: '0.1em'
      }}>
        {playersOnSpace.map(player => renderPlayer(player))}
      </div>
    );
  };

  const renderSpace = (space: PropertySpace, index: number, isCorner: boolean = false) => {
    const owner = gameState.propertyOwnership[space.id];
    const ownerPlayer = owner ? gameState.players.find(p => p.id === owner) : null;
    
    if (isCorner) {
      return renderPlayersOnSpace(index);
    }

    const spaceContent = (
      <div 
        key={`space-${index}`}
        className="space" 
        data-testid={`board-space-${index}`}
        onClick={() => onSpaceClick?.(space)}
        style={{ cursor: 'pointer' }}
      >
        {renderPropertyBar(index)}
        <h3 style={{ fontSize: '0.65em', padding: '0.25em 0.15em', margin: 0, fontWeight: 600, lineHeight: 1.1 }}>
          {space.name.split(' ').map((word, i) => (
            <span key={i}>{word}{i < space.name.split(' ').length - 1 && <br />}</span>
          ))}
        </h3>
        
        {/* Render special space icons */}
        {space.type === 'chance' && <img className="chance" src={chanceSvg} alt="Chance" />}
        {space.type === 'community' && <img className="chest" src={chestSvg} alt="Community Chest" />}
        {space.type === 'railroad' && <img className="rr" src={trainSvg} alt="Railroad" />}
        {space.name === 'Electric Company' && <img className="electric" src={electricSvg} alt="Electric Company" />}
        {space.name === 'Water Works' && <img className="rr" src={waterWorksSvg} alt="Water Works" />}
        {space.name === 'Income Tax' && <img className="income" src={diamondSvg} alt="Income Tax" />}
        {space.name === 'Luxury Tax' && <img className="luxury" src={luxurySvg} alt="Luxury Tax" />}
        
        {/* Price */}
        {space.price && (
          <h3 style={{ fontSize: '0.65em', fontWeight: 600, margin: '0.1em 0' }}>
            <span className="strike">M</span>{space.price}
          </h3>
        )}
        
        {/* Owner indicator - House icon */}
        {ownerPlayer && propertyGroups[index] && (
          <div style={{
            width: '1.2em',
            height: '1.2em',
            margin: '0.1em auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <svg viewBox="0 0 24 24" fill="#228B22" stroke="#1a5c1a" strokeWidth="1.5" style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }}>
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
        )}
        
        {/* Players on this space */}
        {renderPlayersOnSpace(index)}
      </div>
    );

    return spaceContent;
  };

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer.id === currentPlayerId;
  const currentSpace = MONOPOLY_BOARD[currentPlayer.position];

  return (
    <div className="monopoly-classic-wrapper" style={{ position: 'relative' }}>
      {/* Board rotation button */}
      <Button 
        variant="outline" 
        size="icon" 
        onClick={rotateBoard}
        className="absolute top-2 right-2 z-10"
        data-testid="button-rotate-board"
      >
        <RotateCw className="h-4 w-4" />
      </Button>
      
      <div id="gameBoard" className={`container ${getRotationClass()} shadow-lg border border-border/40`}>
        {/* Free Parking Corner */}
        <div 
          className="corner" 
          data-testid="board-space-20"
          onClick={() => onSpaceClick?.(MONOPOLY_BOARD[20])}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          <div className="parking">
            <h2>FREE</h2>
            <img src={parkingSvg} className="parkingCar" alt="Free Parking" />
            PARKING
          </div>
          {renderPlayersOnSpace(20, true)}
        </div>

        {/* Top Row (spaces 21-29) */}
        <div className="gameRow top">
          <div className="row">
            {[21, 22, 23, 24, 25, 26, 27, 28, 29].map(i => renderSpace(MONOPOLY_BOARD[i], i))}
          </div>
        </div>

        {/* Go To Jail Corner */}
        <div 
          className="corner" 
          data-testid="board-space-30"
          onClick={() => onSpaceClick?.(MONOPOLY_BOARD[30])}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          <div className="goToJail">
            <h2>GO TO</h2>
            <img className="policeMan" src={goToJailSvg} alt="Go To Jail" />
            <h2>JAIL</h2>
          </div>
          {renderPlayersOnSpace(30, true)}
        </div>

        {/* Left Side (spaces 19-11, reversed) */}
        <div className="gameRow left">
          <div className="row">
            {[19, 18, 17, 16, 15, 14, 13, 12, 11].map(i => renderSpace(MONOPOLY_BOARD[i], i))}
          </div>
        </div>

        {/* Center */}
        <div className="center">
          <div className="top">
            <div className="cardCase">
              <h1>COMMUNITY CHEST</h1>
              <div className="cChestCards"></div>
            </div>
          </div>
          <div className="center-content">
            <img className="logo" src={monopolyLogoSvg} alt="Monopoly" />
            <cite>
              <p>REGISTERED IN US PATENT OFFICE MARCA REGISTRADA</p>
              <p>© 1935, 1946, 1961, 1974 BY PARKER BROTHERS INC.</p>
              <p>MADE IN U.S.A.</p>
            </cite>
          </div>
          <div className="bottom">
            <div></div>
            <div className="cardCase">
              <h1>CHANCE</h1>
              <div className="chanceCards"></div>
            </div>
          </div>
        </div>

        {/* Right Side (spaces 31-39) */}
        <div className="gameRow right">
          <div className="row">
            {[31, 32, 33, 34, 35, 36, 37, 38, 39].map(i => renderSpace(MONOPOLY_BOARD[i], i))}
          </div>
        </div>

        {/* Jail Corner */}
        <div 
          className="corner jail" 
          data-testid="board-space-10"
          onClick={() => onSpaceClick?.(MONOPOLY_BOARD[10])}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          <h1 className="h1down">JUST</h1>
          <div className="jailBlock">
            <img className="prisoner" src={prisonerSvg} alt="In Jail" />
          </div>
          <h1 className="visit">VISITING</h1>
          {renderPlayersOnSpace(10, true)}
        </div>

        {/* Bottom Row (spaces 9-1, reversed) */}
        <div className="gameRow">
          <div className="row">
            {[9, 8, 7, 6, 5, 4, 3, 2, 1].map(i => renderSpace(MONOPOLY_BOARD[i], i))}
          </div>
        </div>

        {/* GO Corner */}
        <div 
          className="corner go" 
          data-testid="board-space-0"
          onClick={() => onSpaceClick?.(MONOPOLY_BOARD[0])}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          <div className="start">
            <h3>COLLECT<br />$200 SALARY<br />AS YOU PASS</h3>
            <img className="goSvg" src={goSvg} alt="GO" />
          </div>
          {renderPlayersOnSpace(0, true)}
        </div>
      </div>

      {/* Classic board CSS styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto+Condensed&display=swap');
        
        /*
         * Classic Monopoly Board - Vintage Color Palette
         * These colors (#f3e7cd beige, #3c2a2a dark brown) are intentionally fixed
         * to recreate the authentic 1935 Monopoly board aesthetic.
         * They do not adapt to light/dark theme as they represent the physical board game.
         */
        
        .monopoly-classic-wrapper {
          font-family: 'Roboto Condensed', sans-serif;
          color: #3c2a2a;
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          font-size: clamp(11px, 1.6vmin, 18px);
        }

        .monopoly-classic-wrapper h1 { font-size: 1.2em; }
        .monopoly-classic-wrapper h2 { font-size: 0.9em; }
        .monopoly-classic-wrapper h3 { font-size: 0.65em; padding: 0.5em; }
        .monopoly-classic-wrapper cite { display: inline-block; width: 35%; font-size: 0.4em; }

        .container {
          margin: 0.25em auto;
          display: grid;
          grid-template-columns: 7em 36em 7em;
          grid-template-rows: 7em 36em 7em;
          background-color: #3c2a2a;
          padding: 1.5em;
          width: min(calc(100vw - 560px), 56em);
          height: min(85vh, 56em);
          aspect-ratio: 1;
          grid-gap: 0.2em;
          border-radius: 0.4em;
          transform-origin: center;
          box-sizing: border-box;
          position: relative;
          justify-content: center;
          align-content: center;
        }

        .stage0 { transform: rotate(0deg); transition: transform 1s ease-out; }
        .stage90 { transform: rotate(90deg); transition: transform 1s ease-in-out; }
        .stage180 { transform: rotate(180deg); transition: transform 1s ease-in-out; }
        .stage270 { transform: rotate(270deg); transition: transform 1s ease-in-out; }

        .corner, .center { 
          background-color: #f3e7cd;
        }
        
        .gameRow {
          background-color: #f3e7cd;
        }
        
        .chance { margin: 0.15em auto 0.1em auto; padding: 0; width: 1.75em; }
        .rr { margin: 0.25em auto 0.15em auto; width: 2.5em; }
        .chest { margin: 0.25em auto 0.1em auto; padding: 0; width: 2.5em; }
        .electric { margin: 0.2em auto 0.1em auto; padding: 0; width: 2em; }
        .luxury { margin: 0.2em auto 0.1em auto; padding: 0; width: 2.25em; }
        .income { margin: 0.25em auto 0.1em auto; padding: 0; width: 0.65em; }
        
        .parking { transform: rotate(135deg); margin: 0.3em 0 0 0.8em; padding: 0.25em; font-size: 1.15em; }
        .parkingCar { margin: -0.3em auto -0.15em auto; width: 4.5em; }
        
        .goToJail { margin: 0.8em 0.4em 0.4em 0.4em; transform: rotate(-45deg); font-size: 1.15em; }
        .policeMan { display: block; margin: -0.4em auto 0em auto; padding: 0; width: 4.5em; }
        
        .prisoner { margin: 0.1em auto; width: 3.5em; transform: rotate(45deg); }
        
        .start { margin: 0.6em 0.6em 0 0; transform: rotate(-45deg); font-size: 1.15em; }
        .goSvg { margin: -0.8em 1.1em 0.25em 0; width: 5em; }
        
        .center {
          display: grid;
          grid-template-rows: 45% auto 35%;
          text-align: center;
        }
        
        .center .top { display: grid; grid-template-columns: 20% 80%; }
        .center .bottom { display: grid; grid-template-columns: 80% 20%; }
        
        .top .cardCase {
          width: 9.5em;
          transform: rotate(135deg);
          transform-origin: center;
          text-align: center;
          margin: 0 0 3.25em 1.75em;
        }
        
        .bottom .cardCase {
          width: 9.5em;
          transform: rotate(-45deg);
          transform-origin: bottom left;
          text-align: center;
          margin: 0 0 0 1.75em;
        }
        
        .cChestCards, .chanceCards {
          border-width: 5px;
          border-style: solid;
          border-color: #3c2a2a;
          width: 9em;
          height: 7em;
        }
        
        .center-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        
        .logo { 
          width: 75%;
          max-width: 18em;
          display: block;
          margin: 0 auto;
        }
        
        .property { border-bottom: 0.2em solid #3c2a2a; }
        
        .row {
          width: 36em;
          height: 7em;
          display: grid;
          grid-template-columns: repeat(9, 4em);
        }
        
        .row .space {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0.15em;
          overflow: visible;
        }
        
        .row .space:nth-child(n + 2) {
          border-left: 0.15em solid #3c2a2a;
        }
        
        .gameRow.top { transform: rotate(180deg); }
        
        .gameRow.left .row {
          transform: rotate(90deg);
          transform-origin: 0 0;
          margin-left: 7em;
        }
        
        .gameRow.right .row {
          transform: rotate(-90deg);
          transform-origin: 0 0;
          margin-top: 36em;
        }
        
        .jail {
          display: grid;
          grid-template-rows: 80% 20%;
          grid-template-columns: 20% 80%;
          grid-gap: 0.001em;
        }
        
        .jailBlock {
          background-color: #df7042;
          border-left: 0.2em solid #3c2a2a;
          border-bottom: 0.2em solid #3c2a2a;
        }
        
        .jail .h1down {
          transform: rotate(90deg);
          transform-origin: 0 0;
          margin: 2em 2.25em 2.25em 1.25em;
        }
        
        .jail .visit {
          display: block;
          margin: 0 auto 0 auto;
          grid-column: 1 / span 2;
          grid-row: 2;
        }
        
        .strike { text-decoration: line-through; }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.2);
          }
        }
      `}</style>
    </div>
  );
}