import { useCallback, useEffect, useState } from 'react';
import {
  Box, Button, Dialog, DialogContent, Grid, IconButton, Paper, Stack, TextField, Typography, CircularProgress,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

const GOLD = '#f5c85c';
const BLUE = '#0a1a8c';

async function api(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
  return res.json();
}

const goldBox = { border: `2px solid ${GOLD}`, bgcolor: BLUE, color: GOLD, borderRadius: 0 };

const TEAM_COLORS = ['#ff7a59', '#2bb5a0', '#8e6cf0'];
const FRIENDLY = 'Nunito, Arial, sans-serif';

function Scoreboard({ teams, onPick, onReset }) {
  return (
    <Stack direction="row" spacing={2} justifyContent="center" alignItems="stretch" sx={{ mb: 2, flexWrap: 'wrap' }}>
      {teams.map((t, i) => (
        <Button
          key={t.id}
          onClick={() => onPick(t)}
          sx={{ bgcolor: TEAM_COLORS[i % 3], color: '#fff', borderRadius: 4, boxShadow: 3, fontFamily: FRIENDLY, minWidth: 190, flexDirection: 'column', py: 1, textTransform: 'none', '&:hover': { bgcolor: TEAM_COLORS[i % 3], filter: 'brightness(1.1)' } }}
        >
          <Typography sx={{ fontFamily: FRIENDLY, fontWeight: 800, fontSize: 18 }}>{t.name}</Typography>
          <Typography sx={{ fontFamily: FRIENDLY, fontWeight: 900, fontSize: 36, lineHeight: 1.1 }}>{t.score}</Typography>
        </Button>
      ))}
      <Button onClick={onReset} sx={{ color: GOLD, flexDirection: 'column', fontSize: 12 }}>
        <RestartAltIcon fontSize="large" />
        New game
      </Button>
    </Stack>
  );
}

function Board({ categories, onOpen }) {
  const rows = [100, 200, 300, 400, 500];
  return (
    <Box sx={{ bgcolor: '#000', p: 1.5 }}>
      <Grid container columns={5} spacing={1.5}>
        {categories.map((c) => (
          <Grid size={1} key={`h${c.id}`}>
            <Paper sx={{ ...goldBox, bgcolor: '#1b8a4b', color: '#fff', height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0, fontSize: { xs: 11, md: 16 }, px: 0.5 }}>
              {c.name}
            </Paper>
          </Grid>
        ))}
        {rows.flatMap((pts) =>
          categories.map((c) => {
            const q = c.questions.find((x) => x.points === pts);
            return (
              <Grid size={1} key={`${c.id}-${pts}`}>
                <Button
                  fullWidth
                  disabled={q.played}
                  onClick={() => onOpen(q.id)}
                  aria-label={`${c.name} for ${pts}`}
                  sx={{
                    ...goldBox, height: 80, fontFamily: 'Oswald', fontWeight: 700, fontSize: { xs: 24, md: 38 },
                    textDecoration: 'underline', '&:hover': { bgcolor: '#1630c0' },
                    '&.Mui-disabled': { bgcolor: '#050b3a', color: 'transparent', borderColor: '#333', textDecoration: 'none' },
                  }}
                >
                  {pts}
                </Button>
              </Grid>
            );
          })
        )}
      </Grid>
    </Box>
  );
}

const TIMER_SECONDS = 30;

function Timer({ stopped }) {
  const [left, setLeft] = useState(TIMER_SECONDS);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || stopped) return undefined;
    const id = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(id);
  }, [running, stopped]);
  useEffect(() => { if (left === 0) setRunning(false); }, [left]);

  const started = left < TIMER_SECONDS || running;
  const color = left === 0 ? '#ff6b6b' : left <= 10 ? '#ffb347' : GOLD;
  return (
    <Stack alignItems="center" spacing={1}>
      <Box sx={{ width: 120, height: 120, borderRadius: '50%', border: `6px solid ${color}`, display: 'grid', placeItems: 'center', color, fontFamily: FRIENDLY, fontWeight: 900, fontSize: 52 }} aria-live="off">
        {left}
      </Box>
      {left === 0 && <Typography sx={{ color, fontWeight: 800, fontFamily: FRIENDLY }}>Time's up!</Typography>}
      {!started && !stopped && <Button variant="contained" onClick={() => setRunning(true)} sx={{ fontWeight: 800 }}>Start {TIMER_SECONDS}s Timer</Button>}
      {started && left > 0 && !stopped && (
        <Button size="small" onClick={() => setRunning((r) => !r)} sx={{ color }}>{running ? 'Pause' : 'Resume'}</Button>
      )}
    </Stack>
  );
}

function QuestionScreen({ q, onBack }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <Box sx={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, textAlign: 'center', p: 2 }}>
      <Typography sx={{ fontFamily: 'Oswald', color: GOLD, fontSize: 36 }}>{q.category} - {q.points}</Typography>
      <Typography sx={{ fontFamily: 'Oswald', fontWeight: 500, fontSize: { xs: 28, md: 48 }, maxWidth: 1000, whiteSpace: 'pre-line' }}>{q.question}</Typography>
      {q.image && <Box component="img" src={q.image} alt="Question" sx={{ maxWidth: '90%', maxHeight: '30vh', objectFit: 'contain', borderRadius: 2 }} />}
      <Timer stopped={revealed} />
      {revealed ? (
        <Typography sx={{ fontFamily: 'Oswald', fontWeight: 700, color: GOLD, fontSize: { xs: 36, md: 64 } }}>{q.answer || 'Answer coming soon'}</Typography>
      ) : (
        <Button variant="contained" size="large" onClick={() => setRevealed(true)} sx={{ fontSize: 22, px: 5, py: 1.5 }}>
          Reveal Answer
        </Button>
      )}
      <Button variant="outlined" size="large" onClick={onBack}>Back to Game Board</Button>
    </Box>
  );
}

function ScoreDialog({ team, onClose, onDelta, onRename }) {
  const [name, setName] = useState(team?.name ?? '');
  useEffect(() => setName(team?.name ?? ''), [team?.id]);
  if (!team) return null;
  const steps = [100, 50, 25];
  const save = () => { if (name.trim() && name.trim() !== team.name) onRename(team.id, name); };
  const close = () => { save(); onClose(); };
  return (
    <Dialog open onClose={close} PaperProps={{ sx: { bgcolor: '#fffaf0', color: '#33334d', width: 420, borderRadius: 5, fontFamily: FRIENDLY } }}>
      <DialogContent>
        <Typography variant="h4" sx={{ mb: 1, fontFamily: FRIENDLY, fontWeight: 900, textAlign: "center" }}>Scoreboard</Typography>
        <TextField
          variant="outlined" size="small" label="Team name (type to change)" value={name} onChange={(e) => setName(e.target.value)}
          onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          inputProps={{ style: { textAlign: 'center', fontWeight: 800, fontSize: 24, color: '#33334d', fontFamily: FRIENDLY }, 'aria-label': 'Team name', maxLength: 30 }}
          fullWidth sx={{ mb: 2 }}
        />
        <Box sx={{ background: 'linear-gradient(135deg, #ffb36b, #ff7a59)', fontFamily: FRIENDLY, fontWeight: 900, color: '#fff', borderRadius: 6, py: 2, textAlign: 'center', fontSize: 64, boxShadow: 3, mb: 3 }}>
          {team.score}
        </Box>
        <Grid container spacing={2}>
          {steps.map((s) => (
            <Grid container size={12} spacing={2} key={s}>
              <Grid size={6}>
                <Button fullWidth variant="contained" onClick={() => onDelta(team.id, s)}
                  sx={{ py: 1.5, fontSize: 20, color: '#fff', fontFamily: FRIENDLY, fontWeight: 800, background: 'linear-gradient(#5fd3a0, #2bb57a)', borderRadius: 4 }}>+{s}</Button>
              </Grid>
              <Grid size={6}>
                <Button fullWidth variant="contained" onClick={() => onDelta(team.id, -s)}
                  sx={{ py: 1.5, fontSize: 20, color: '#fff', fontFamily: FRIENDLY, fontWeight: 800, background: 'linear-gradient(#ff9a8b, #f0605a)', borderRadius: 4 }}>-{s}</Button>
              </Grid>
            </Grid>
          ))}
        </Grid>
        <Button fullWidth onClick={close} sx={{ mt: 3, color: '#6a4fd0', fontFamily: FRIENDLY, fontWeight: 800 }}>Done</Button>
      </DialogContent>
    </Dialog>
  );
}

export default function App() {
  const [categories, setCategories] = useState(null);
  const [teams, setTeams] = useState([]);
  const [question, setQuestion] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [b, t] = await Promise.all([api('/api/board'), api('/api/teams')]);
      setCategories(b.categories);
      setTeams(t);
      setError('');
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openQuestion = async (id) => {
    try {
      const q = await api(`/api/questions/${id}`);
      await api(`/api/questions/${id}/played`, { method: 'POST' });
      setQuestion(q);
    } catch (e) { setError(e.message); }
  };
  const back = async () => { setQuestion(null); await load(); };

  const updateTeam = (t) => setTeams((ts) => ts.map((x) => (x.id === t.id ? t : x)));
  const delta = async (id, d) => {
    try { updateTeam(await api(`/api/teams/${id}/score`, { method: 'POST', body: { delta: d } })); }
    catch (e) { setError(e.message); }
  };
  const rename = async (id, name) => {
    try { updateTeam(await api(`/api/teams/${id}`, { method: 'PUT', body: { name } })); }
    catch (e) { setError(e.message); }
  };
  const reset = async () => {
    if (!window.confirm('Start a new game? Scores reset to 0 and all tiles come back.')) return;
    await api('/api/reset', { method: 'POST' });
    load();
  };

  if (!categories) {
    return <Box sx={{ display: 'grid', placeItems: 'center', height: '100vh' }}>{error ? <Typography color="error">Cannot reach server: {error}</Typography> : <CircularProgress />}</Box>;
  }

  return (
    <Box sx={{ maxWidth: 1250, mx: 'auto', p: 2 }}>
      {error && <Typography color="error" sx={{ textAlign: 'center' }}>{error}</Typography>}
      {question ? (
        <QuestionScreen q={question} onBack={back} />
      ) : (
        <>
          <Typography sx={{ fontFamily: 'Oswald', textAlign: 'center', color: GOLD, fontSize: 34, letterSpacing: 4, mb: 1 }}>MY PARTY</Typography>
          <Scoreboard teams={teams} onPick={(t) => setEditingId(t.id)} onReset={reset} />
          <Board categories={categories} onOpen={openQuestion} />
        </>
      )}
      <ScoreDialog team={teams.find((t) => t.id === editingId)} onClose={() => setEditingId(null)} onDelta={delta} onRename={rename} />
    </Box>
  );
}
