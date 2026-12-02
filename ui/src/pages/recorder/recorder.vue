<template>
	<div class="root">
		<div class="hdr">
			<div class="ibtn ibtn-l" v-if="view !== 'studio'" :class="pressed === 'back' ? 'pr' : ''" @click="onBack" @touchstart="press('back', 1)" @touchend="press('back', 0)">
				<image class="ico20" :src="require('./images/back.png')" />
				<div class="hit"></div>
			</div>
			<text class="hdr-title" :class="view === 'studio' ? '' : 'hdr-ind'">{{ hdrTitle }}</text>
			<div class="ibtn ibtn-f" v-if="view === 'studio'" :class="pressed === 'folder' ? 'pr' : ''" @click="onOpenFiles" @touchstart="press('folder', 1)" @touchend="press('folder', 0)">
				<image class="ico20" :src="require('./images/folder.png')" />
				<div class="hit"></div>
			</div>
			<div class="ibtn ibtn-r" v-if="view === 'studio'" :class="pressed === 'power' ? 'pr' : ''" @click="onExit" @touchstart="press('power', 1)" @touchend="press('power', 0)">
				<image class="ico20" :src="require('./images/power.png')" />
				<div class="hit"></div>
			</div>
			<div class="ibtn ibtn-r" v-if="view === 'files'" :class="refreshSpin" @click="onRefresh" @touchstart="press('refresh', 1)" @touchend="press('refresh', 0)">
				<image class="ico20" :src="require('./images/refresh.png')" />
				<div class="hit"></div>
			</div>
			<div class="hdr-line"></div>
		</div>

		<div class="stage" :class="stageOn ? '' : 'dim'" v-if="view === 'studio'">
			<text class="st-title">{{ phaseText }}</text>
			<text class="st-timer">{{ elapsedText }}</text>
			<text class="st-last">{{ lastLine }}</text>
			<text class="st-mem">{{ memLine }}</text>
			<text class="st-hint">{{ hintText }}</text>
			<div class="rec-ring" :class="beat ? 'p1' : 'p0'" v-if="phase === 'recording'"></div>
			<div :class="recClass" @click="toggleRecord" @touchstart="press('rec', 1)" @touchend="press('rec', 0)">
				<image class="rec-ico" :class="busy ? 'off' : ''" :src="require('./images/record.png')" v-if="phase !== 'recording'" />
				<image class="rec-ico" :class="busy ? 'off' : ''" :src="require('./images/stop.png')" v-else />
				<div class="hit"></div>
			</div>
			<text :class="recLabelClass">{{ recLabel }}</text>
		</div>

		<div class="stage" :class="stageOn ? '' : 'dim'" v-if="view === 'files'">
			<scroller class="fl-list" :key="filesKey">
				<div v-for="f in files" :key="f.name" :class="rowClass(f)">
					<image class="row-ico" :src="require('./images/video.png')" />
					<text class="row-name">{{ f.name }}</text>
					<text class="row-size">{{ f.sizeText }}</text>
					<div class="row-main" @click="openPlayer(f)">
						<div class="hit"></div>
					</div>
					<div class="row-btn row-play" :class="pressedRow === 'p:' + f.name ? 'pr' : ''" @click="openPlayer(f)" @touchstart="pressRow('p:' + f.name, 1)" @touchend="pressRow('p:' + f.name, 0)">
						<image class="ico16" :src="require('./images/play.png')" />
						<div class="hit"></div>
					</div>
					<div class="row-btn row-del" :class="pressedRow === 'd:' + f.name ? 'pr' : ''" @click="askDelete(f)" @touchstart="pressRow('d:' + f.name, 1)" @touchend="pressRow('d:' + f.name, 0)">
						<image class="ico16" :src="require('./images/trash.png')" />
						<div class="hit"></div>
					</div>
				</div>
			</scroller>
			<div v-if="!files.length">
				<image class="empty-ico" :src="require('./images/empty.png')" />
				<text class="empty-tx">还没有录制文件</text>
			</div>
			<text class="fl-foot">{{ filesFoot }}</text>
		</div>

		<div class="stage" :class="stageOn ? '' : 'dim'" v-if="view === 'player'">
			<div class="pv-video">
				<image class="pv-img" v-if="frameSrc" :src="frameSrc" resize="contain" @load="onFrameLoad" />
			</div>
			<div class="pv-seek-wrap" @touchstart="onSeekTouch" @touchend="onSeekTouchEnd">
				<seekbar class="pv-seek" :min="0" :max="seekMax" :value="seekValue" :step="1" active-color="#60cdff" background-color="#3a3a3a" handle-color="#ffffff" :track-size="4" :handle-size="16" @changing="onSeeking" @change="onSeek" />
			</div>
			<div class="pv-play" :class="pressed === 'play' ? 'pr' : ''" @click="togglePlay" @touchstart="press('play', 1)" @touchend="press('play', 0)">
				<image class="ico16" v-if="playPlaying" :src="require('./images/pause.png')" />
				<image class="ico16" v-else :src="require('./images/play.png')" />
				<div class="hit"></div>
			</div>
			<text class="pv-time">{{ playTimeText }}</text>
			<text class="pv-name">{{ playName }}</text>
		</div>

		<div class="md-mask" v-if="showDelete">
			<div class="md-box" :class="mdOn ? 'on' : 'off'">
				<text class="md-title">删除录制文件</text>
				<text class="md-sub">{{ deleteName }}</text>
				<div class="md-btn md-cancel" :class="pressed === 'mc' ? 'pr' : ''" @click="cancelDelete" @touchstart="press('mc', 1)" @touchend="press('mc', 0)">
					<text class="md-tx">取消</text>
					<div class="hit"></div>
				</div>
				<div class="md-btn md-ok" :class="pressed === 'mo' ? 'pr' : ''" @click="confirmDelete" @touchstart="press('mo', 1)" @touchend="press('mo', 0)">
					<text class="md-tx">删除</text>
					<div class="hit"></div>
				</div>
			</div>
		</div>

		<div class="toast" :class="toastOn ? 'on' : ''" v-if="toastText">
			<text class="toast-tx" :class="toastErr ? 'err' : ''">{{ toastText }}</text>
		</div>
	</div>
</template>

<script>
import { Shell } from 'editor';

var BASE_DIR = '/userdisk/Favorite/Recording';
var VALUE_FILE = BASE_DIR + '/value.txt';
var SCRIPT_FILE = BASE_DIR + '/record_daemon.sh';
var PID_FILE = BASE_DIR + '/record_daemon.pid';
var FF_PID_FILE = BASE_DIR + '/ffmpeg.pid';
var START_FILE = BASE_DIR + '/record_start.txt';
var LAST_FILE = BASE_DIR + '/last_record.txt';
var VER_FILE = BASE_DIR + '/.recorder_version';
var PV_DIR = '/tmp/recplay';
var DAEMON_VERSION = '1';
var PLAY_FPS = 30;

var SCRIPT_BODY = String.raw`#!/bin/bash
# ============================================================
#  Screen recorder daemon for HaasUI miniapp (DictPen X7 Pro)
#
#  Control file : /userdisk/Favorite/Recording/value.txt
#                 1 = recording, 0 = stop
#  Started by    : the miniapp, detached (setsid/nohup)
#  Survives app exit, keeps recording until value.txt = 0.
#
#  Capture pipeline is the validated one from Radio.bat:
#    ffmpeg -f kmsgrab -i /dev/dri/card0 \
#      -vf hwdownload,format=bgra,transpose=1 \
#      -c:v mpeg4 -q:v 5 out.mp4
#  /tmp is RAM on this device, so output goes to /userdisk.
#
#  Robustness: kmsgrab has no real timebase, so frames are stamped
#  with the wall clock and the output is forced to CFR 30. Without
#  that, a capture slower than real time yields a file much SHORTER
#  than the time the user recorded.
#  One recording is written as parts rec_<sess>-pN.mp4, so a crashed
#  or restarted capture never loses what was already written; the
#  parts are concatenated into rec_<sess>.mp4 on stop.
# ============================================================

BASE=/userdisk/Favorite/Recording
VALUE=$BASE/value.txt
PIDFILE=$BASE/record_daemon.pid
FFPIDFILE=$BASE/ffmpeg.pid
STARTFILE=$BASE/record_start.txt
CURRENTFILE=$BASE/current_record.txt
LASTFILE=$BASE/last_record.txt
SESSFILE=$BASE/session.txt
LOGFILE=$BASE/record_daemon.log
ERRLOG=$BASE/ffmpeg_err.log
ERRLST=$BASE/last_error.txt
LISTFILE=$BASE/parts.txt

PATH=/usr/bin:/bin:/usr/sbin:/sbin:$PATH
export PATH

mkdir -p "$BASE" 2>/dev/null

# ---------- helpers ----------
# a stale pid file can be reused by an unrelated process, so confirm the
# command line before trusting it
is_our_proc() {
    P=$1
    PAT=$2
    [ -n "$P" ] || return 1
    [ -r "/proc/$P/cmdline" ] || return 1
    CMD=$(tr '\000' ' ' < "/proc/$P/cmdline" 2>/dev/null)
    case "$CMD" in
        *"$PAT"*) return 0 ;;
    esac
    return 1
}

log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') $*" >> "$LOGFILE"
}

rotate_log() {
    if [ -f "$LOGFILE" ]; then
        SZ=$(wc -c < "$LOGFILE" 2>/dev/null | tr -d ' ')
        if [ -n "$SZ" ] && [ "$SZ" -gt 262144 ]; then
            mv -f "$LOGFILE" "$LOGFILE.1" 2>/dev/null
        fi
    fi
}

# keep ffmpeg stderr small: it is the only place a capture failure shows up
trim_err() {
    if [ -f "$ERRLOG" ]; then
        SZ=$(wc -c < "$ERRLOG" 2>/dev/null | tr -d ' ')
        if [ -n "$SZ" ] && [ "$SZ" -gt 131072 ]; then
            tail -n 200 "$ERRLOG" > "$ERRLOG.tmp" 2>/dev/null
            mv -f "$ERRLOG.tmp" "$ERRLOG" 2>/dev/null
        fi
    fi
}

# remember why the last attempt failed, the UI shows this to the user
note_err() {
    if [ -f "$ERRLOG" ]; then
        tail -n 20 "$ERRLOG" > "$ERRLST" 2>/dev/null
    fi
}

mem_avail_kb() {
    awk '/^MemAvailable:/ { print $2 }' /proc/meminfo 2>/dev/null
}

# 1GB RAM device: release page cache when memory gets tight.
# ffmpeg also gets a high oom_score so the kernel picks it before
# system services if pressure becomes critical.
clean_ram() {
    A=$(mem_avail_kb)
    if [ -n "$A" ] && [ "$A" -lt 130000 ]; then
        sync
        echo 3 > /proc/sys/vm/drop_caches 2>/dev/null
        log "low memory, available=$A kB, dropped caches"
    fi
}

# ---------- single instance ----------
if [ -f "$PIDFILE" ]; then
    OLDPID=$(cat "$PIDFILE" 2>/dev/null)
    if is_our_proc "$OLDPID" record_daemon; then
        exit 0
    fi
fi
echo $$ > "$PIDFILE"

# the daemon must not die together with the app terminal
trap '' HUP

REC_PID=0
CUR_OUT=""
STARTED_AT=0
FAILS=0
TICK=0
PARTS=0
LASTSZ=-1
LASTGROW=0
# 1 = wallclock timestamps + CFR (correct duration), 2 = plain
# Radio.bat pipeline, used if the first one is rejected by this ffmpeg
MODE=1

# ---------- session ----------
# reuse the session of a recording that is still in progress, so a
# daemon restart does not start a second, separate clip
SESS=""
if [ -f "$SESSFILE" ] && [ -f "$STARTFILE" ]; then
    SESS=$(head -n 1 "$SESSFILE" 2>/dev/null)
fi
if [ -z "$SESS" ]; then
    SESS=$(date '+%Y%m%d_%H%M%S')
    echo "$SESS" > "$SESSFILE"
fi
PREFIX=$BASE/rec_$SESS
FINAL=$BASE/rec_$SESS.mp4
PARTS=$(ls "$PREFIX"-p*.mp4 2>/dev/null | wc -l | tr -d ' ')

kill_ffmpeg() {
    if [ -z "$REC_PID" ] || [ "$REC_PID" = "0" ]; then
        REC_PID=0
        rm -f "$FFPIDFILE"
        return 0
    fi
    if kill -0 "$REC_PID" 2>/dev/null; then
        log "kill ffmpeg pid=$REC_PID"
        # SIGINT lets ffmpeg finalize the current part
        kill -INT "$REC_PID" 2>/dev/null
        N=0
        while kill -0 "$REC_PID" 2>/dev/null; do
            N=$((N + 1))
            if [ "$N" -ge 12 ]; then
                log "ffmpeg did not exit in 12s, killing"
                kill -TERM "$REC_PID" 2>/dev/null
                sleep 1
                kill -KILL "$REC_PID" 2>/dev/null
                break
            fi
            sleep 1
        done
    fi
    wait "$REC_PID" 2>/dev/null
    REC_PID=0
    rm -f "$FFPIDFILE"
}

start_ffmpeg() {
    if [ "$PARTS" -ge 60 ]; then
        log "too many parts (60), giving up on this recording"
        echo 0 > "$VALUE"
        return 1
    fi
    PARTS=$((PARTS + 1))
    CUR_OUT=$PREFIX-p$PARTS.mp4
    echo "$CUR_OUT" > "$CURRENTFILE"
    # keep the session start time across part restarts, the UI timer reads it
    if [ ! -f "$STARTFILE" ]; then
        date '+%s' > "$STARTFILE"
    fi
    LASTSZ=-1
    LASTGROW=$(date '+%s')
    trim_err
    # wallclock timestamps + CFR 30: the file length follows the real
    # recording time even when the capture cannot keep up
    if [ "$MODE" = "1" ]; then
        nice -n 10 ffmpeg -hide_banner -loglevel warning -nostdin -threads 2 -use_wallclock_as_timestamps 1 -f kmsgrab -i /dev/dri/card0 -vf hwdownload,format=bgra,transpose=1 -c:v mpeg4 -q:v 5 -pix_fmt yuv420p -r 30 -y "$CUR_OUT" >> "$ERRLOG" 2>&1 &
    else
        nice -n 10 ffmpeg -hide_banner -loglevel warning -nostdin -threads 2 -f kmsgrab -i /dev/dri/card0 -vf hwdownload,format=bgra,transpose=1 -c:v mpeg4 -q:v 5 -y "$CUR_OUT" >> "$ERRLOG" 2>&1 &
    fi
    REC_PID=$!
    echo "$REC_PID" > "$FFPIDFILE"
    echo 700 > "/proc/$REC_PID/oom_score_adj" 2>/dev/null
    log "ffmpeg start, mode=$MODE, pid=$REC_PID, out=$CUR_OUT"
    return 0
}

# stitch the parts of this session into one playable clip
finalize() {
    GOOD=0
    P=0
    : > "$LISTFILE" 2>/dev/null
    while [ "$P" -lt "$PARTS" ]; do
        P=$((P + 1))
        F=$PREFIX-p$P.mp4
        [ -f "$F" ] || continue
        SZ=$(wc -c < "$F" 2>/dev/null | tr -d ' ')
        if [ -n "$SZ" ] && [ "$SZ" -gt 4096 ]; then
            GOOD=$((GOOD + 1))
            echo "file '$F'" >> "$LISTFILE"
        else
            rm -f "$F"
        fi
    done

    SAVED=""
    if [ "$GOOD" = "1" ]; then
        P=0
        while [ "$P" -lt "$PARTS" ]; do
            P=$((P + 1))
            F=$PREFIX-p$P.mp4
            if [ -f "$F" ]; then
                mv -f "$F" "$FINAL" 2>/dev/null
                break
            fi
        done
        [ -f "$FINAL" ] && SAVED=$FINAL
    elif [ "$GOOD" -gt 1 ]; then
        trim_err
        ffmpeg -hide_banner -loglevel warning -nostdin -f concat -safe 0 -i "$LISTFILE" -c copy -y "$FINAL" >> "$ERRLOG" 2>&1
        SZ=0
        [ -f "$FINAL" ] && SZ=$(wc -c < "$FINAL" 2>/dev/null | tr -d ' ')
        if [ -n "$SZ" ] && [ "$SZ" -gt 4096 ]; then
            SAVED=$FINAL
            P=0
            while [ "$P" -lt "$PARTS" ]; do
                P=$((P + 1))
                rm -f "$PREFIX-p$P.mp4"
            done
        else
            rm -f "$FINAL"
            # concat failed: keep the parts, report the largest one
            BEST=""
            BEST_SZ=0
            P=0
            while [ "$P" -lt "$PARTS" ]; do
                P=$((P + 1))
                F=$PREFIX-p$P.mp4
                [ -f "$F" ] || continue
                SZ=$(wc -c < "$F" 2>/dev/null | tr -d ' ')
                if [ -n "$SZ" ] && [ "$SZ" -gt "$BEST_SZ" ]; then
                    BEST_SZ=$SZ
                    BEST=$F
                fi
            done
            if [ -n "$BEST" ]; then
                SAVED=$BEST
                log "concat failed, report largest part $BEST"
            fi
        fi
    fi

    if [ -n "$SAVED" ]; then
        echo "$SAVED" > "$LASTFILE"
        SZ=$(wc -c < "$SAVED" 2>/dev/null | tr -d ' ')
        log "saved $SAVED, bytes=$SZ, parts=$GOOD"
    else
        log "nothing saved, parts=$PARTS"
    fi
    rm -f "$LISTFILE" "$STARTFILE" "$CURRENTFILE" "$SESSFILE"
    PARTS=0
}

on_exit() {
    rm -f "$PIDFILE"
    log "daemon exit, pid=$$"
}

on_term() {
    log "daemon got TERM/INT, stopping ffmpeg"
    kill_ffmpeg
    finalize
    exit 0
}

trap on_exit EXIT
trap on_term TERM INT

log "daemon start, pid=$$, session=$SESS, parts=$PARTS"

# ---------- adopt an ffmpeg left over from a previous app run ----------
if [ -f "$FFPIDFILE" ]; then
    OP=$(cat "$FFPIDFILE" 2>/dev/null)
    if is_our_proc "$OP" ffmpeg; then
        REC_PID=$OP
        CUR_OUT=$(ls "$PREFIX"-p*.mp4 2>/dev/null | tail -n 1)
        STARTED_AT=$(date '+%s')
        LASTGROW=$STARTED_AT
        log "adopted running ffmpeg, pid=$OP, out=$CUR_OUT"
    else
        rm -f "$FFPIDFILE"
    fi
fi

# ---------- main loop ----------
while true; do
    V=$(head -n 1 "$VALUE" 2>/dev/null)
    if [ -z "$V" ]; then
        V=0
    fi

    if [ "$V" != "1" ]; then
        break
    fi

    NOW=$(date '+%s')

    if [ "$REC_PID" = "0" ] || ! kill -0 "$REC_PID" 2>/dev/null; then
        if [ "$REC_PID" != "0" ]; then
            UP=$((NOW - STARTED_AT))
            REC_PID=0
            rm -f "$FFPIDFILE"
            if [ "$UP" -lt 10 ]; then
                FAILS=$((FAILS + 1))
            else
                FAILS=0
            fi
            log "ffmpeg exited, uptime=$UP sec, fails=$FAILS"
            if [ "$FAILS" -ge 2 ] && [ "$MODE" = "1" ]; then
                MODE=2
                FAILS=0
                log "capture keeps failing, fallback to the plain Radio.bat pipeline"
            fi
            if [ "$FAILS" -ge 5 ]; then
                log "ffmpeg failed 5 times in a row, stop and report"
                note_err
                echo 0 > "$VALUE"
                break
            fi
            sleep 2
        fi

        FREE=$(df -k "$BASE" 2>/dev/null | awk 'NR==2 { print $4 }')
        if [ -n "$FREE" ] && [ "$FREE" -lt 102400 ]; then
            log "disk space low, free=$FREE kB, refuse to start"
            echo 0 > "$VALUE"
            break
        fi

        start_ffmpeg || break
        STARTED_AT=$(date '+%s')
    else
        # watchdog: ffmpeg alive but the file stopped growing
        SZ=0
        if [ -n "$CUR_OUT" ] && [ -f "$CUR_OUT" ]; then
            SZ=$(wc -c < "$CUR_OUT" 2>/dev/null | tr -d ' ')
        fi
        if [ -z "$SZ" ]; then
            SZ=0
        fi
        if [ "$SZ" != "$LASTSZ" ]; then
            LASTSZ=$SZ
            LASTGROW=$NOW
        fi
        if [ "$LASTGROW" -gt 0 ] && [ $((NOW - LASTGROW)) -ge 25 ]; then
            log "watchdog: output stalled at $SZ bytes for 25s, restarting"
            kill_ffmpeg
        fi
    fi

    TICK=$((TICK + 1))
    if [ $((TICK % 10)) -eq 0 ]; then
        clean_ram
    fi
    if [ $((TICK % 30)) -eq 0 ]; then
        FREE=$(df -k "$BASE" 2>/dev/null | awk 'NR==2 { print $4 }')
        if [ -n "$FREE" ] && [ "$FREE" -lt 102400 ]; then
            log "disk space low while recording, free=$FREE kB, stop"
            echo 0 > "$VALUE"
            break
        fi
    fi
    if [ $((TICK % 60)) -eq 0 ]; then
        rotate_log
    fi
    sleep 1
done

kill_ffmpeg
finalize
rm -f "$PIDFILE" "$FFPIDFILE"
log "daemon exit, pid=$$"
exit 0
`;

function pad2(n) {
	if (n < 10) { return '0' + n; }
	return '' + n;
}

function pad5(n) {
	var s = '' + n;
	while (s.length < 5) { s = '0' + s; }
	return s;
}

function fmtClock(sec) {
	var s = Math.floor(sec);
	if (!isFinite(s) || s < 0) { s = 0; }
	var h = Math.floor(s / 3600);
	var m = Math.floor((s % 3600) / 60);
	var q = s % 60;
	if (h > 0) { return h + ':' + pad2(m) + ':' + pad2(q); }
	return pad2(m) + ':' + pad2(q);
}

function fmtBytes(n) {
	var v = Number(n);
	if (!isFinite(v) || v < 0) { return '0 B'; }
	if (v < 1024) { return v + ' B'; }
	if (v < 1048576) { return (v / 1024).toFixed(1) + ' KB'; }
	if (v < 1073741824) { return (v / 1048576).toFixed(1) + ' MB'; }
	return (v / 1073741824).toFixed(2) + ' GB';
}

export default {
	data() {
		return {
			view: 'studio',
			ready: false,
			booted: false,
			initError: '',
			stageOn: true,
			switchAt: 0,
			switchSeq: 0,
			mdAt: 0,

			value: 0,
			daemonAlive: false,
			ffAlive: false,
			phase: 'idle',
			startTs: 0,
			elapsed: 0,
			lastSeen: '',
			memTotal: 0,
			memAvail: 0,
			diskFree: 0,

			files: [],
			filesKey: 0,
			listOn: true,

			busy: false,
			busyUntil: 0,
			beat: 0,
			pressed: '',
			pressedRow: '',
			refreshSpin: '',
			lastTapAt: 0,
			pressAt: 0,
			lastRelaunch: 0,
			lastError: '',
			toastText: '',
			toastErr: false,
			toastOn: false,
			toastTimer: 0,

			showDelete: false,
			mdOn: false,
			deleteName: '',

			playName: '',
			playPath: '',
			playTotal: 0,
			playPos: 0,
			playPlaying: false,
			playPortrait: false,
			playPid: 0,
			playMax: 0,
			playShow: 0,
			playSeekBase: 0,
			playEnded: false,
			pvPoll: 0,
			seeking: false,
			seekDraft: 0,
			seekTouchAt: 0,
			playState: '',
			frameSrc: '',
			frameOn: false,

			pollId: 0,
			tickId: 0,
			uiId: 0,
			playId: 0,
			statId: 0
		};
	},
	computed: {
		phaseText() {
			if (this.initError) { return '初始化失败'; }
			if (this.phase === 'recording') { return '录制中'; }
			if (this.phase === 'starting') { return '启动中'; }
			if (this.phase === 'stopping') { return '正在保存'; }
			return '待机';
		},
		recording() {
			return this.phase === 'recording' || this.phase === 'starting';
		},
		hdrTitle() {
			if (this.view === 'files') { return '录制文件'; }
			if (this.view === 'player') { return this.playName || '播放'; }
			return '录屏';
		},
		dotClass() {
			var c = 'st-dot';
			if (this.phase === 'recording') { c = c + ' live'; }
			if (this.phase === 'starting' || this.phase === 'stopping') { c = c + ' wait'; }
			if (this.beat) { c = c + ' p1'; } else { c = c + ' p0'; }
			return c;
		},
		recClass() {
			var c = 'rec-btn';
			if (this.phase === 'recording') { c = c + ' is-rec'; }
			if (this.busy) { c = c + ' is-busy'; }
			if (this.pressed === 'rec') { c = c + ' is-pr'; }
			return c;
		},
		recLabelClass() {
			var c = 'rec-label';
			if (this.recording) { c = c + ' live'; }
			if (this.busy) { c = c + ' dim'; }
			return c;
		},
		recLabel() {
			if (this.phase === 'starting') { return '启动中'; }
			if (this.phase === 'stopping') { return '保存中'; }
			if (this.phase === 'recording') { return '停止录制'; }
			return '开始录制';
		},
		elapsedText() {
			return fmtClock(this.elapsed);
		},
		lastLine() {
			if (this.lastSeen) { return '最近  ' + this.lastSeen; }
			return '还没有录制文件';
		},
		memLine() {
			if (!this.memTotal) { return '内存  --'; }
			return '内存  ' + this.memAvail + 'MB 可用 / ' + this.memTotal + 'MB';
		},
		hintText() {
			if (this.initError) { return this.initError; }
			if (!this.ready) { return '正在初始化'; }
			if (this.busy && this.phase === 'starting') { return '正在启动录制，请稍候'; }
			if (this.busy && this.phase === 'stopping') { return '正在写入文件，请稍候'; }
			if (this.phase === 'recording') { return '录制在后台运行，退出应用也不会中断'; }
			if (this.lastError) {
				if (this.lastSeen) { return '上次录制中断，片段已保留'; }
				return '上次录制失败，原因见 last_error.txt';
			}
			return '点右侧按钮开始录制';
		},
		filesFoot() {
			if (!this.files.length) { return ''; }
			var total = 0;
			for (var i = 0; i < this.files.length; i++) { total += this.files[i].size; }
			return this.files.length + ' 个文件，共 ' + fmtBytes(total);
		},
		seekMax() {
			var m = Math.round(this.playTotal);
			if (m < 1) { return 1; }
			return m;
		},
		seekValue() {
			if (this.seeking) { return this.seekDraft; }
			return Math.round(this.playPos);
		},
		playTimeText() {
			return fmtClock(this.playPos) + ' / ' + fmtClock(this.playTotal);
		}
	},
	created() {
		this.boot();
	},
	mounted() {
		this.boot();
	},
	beforeUnmount() {
		if (this.pollId) { clearInterval(this.pollId); }
		if (this.tickId) { clearInterval(this.tickId); }
		if (this.uiId) { clearInterval(this.uiId); }
		if (this.playId) { clearInterval(this.playId); }
		if (this.statId) { clearInterval(this.statId); }
		if (this.pvPoll) { clearInterval(this.pvPoll); }
		if (this.toastTimer) { clearTimeout(this.toastTimer); }
		this.stopPump();
	},
	methods: {
		async run(cmd) {
			try {
				var out = await Shell.exec(cmd);
				if (typeof out === 'string') { return out; }
				if (out && typeof out.stdout === 'string') { return out.stdout; }
				return '';
			} catch (e) {
				return '';
			}
		},
		wait(ms) {
			return new Promise(function (res) {
				setTimeout(function () { res(1); }, ms);
			});
		},
		guardTap() {
			var now = Date.now();
			if (now - this.lastTapAt < 350) { return false; }
			this.lastTapAt = now;
			return true;
		},
		press(name, on) {
			if (on) {
				this.pressed = name;
				this.pressAt = Date.now();
			} else if (this.pressed === name) {
				this.pressed = '';
			}
		},
		pressRow(name, on) {
			if (on) {
				this.pressedRow = name;
				this.pressAt = Date.now();
			} else if (this.pressedRow === name) {
				this.pressedRow = '';
			}
		},
		rowClass(f) {
			var c = 'row';
			if (this.pressedRow === f.name) { c = c + ' pr'; }
			if (f.out) { c = c + ' out'; }
			return c;
		},
		showNotice(msg, isErr) {
			var self = this;
			this.toastText = msg;
			this.toastErr = isErr ? true : false;
			this.toastOn = false;
			setTimeout(function () { self.toastOn = true; }, 24);
			if (this.toastTimer) { clearTimeout(this.toastTimer); }
			this.toastTimer = setTimeout(function () {
				self.toastOn = false;
				self.toastTimer = setTimeout(function () { self.toastText = ''; }, 320);
			}, 2200);
		},
		async boot() {
			if (this.booted) { return; }
			this.booted = true;
			var self = this;
			// 定时器先起来：即使后面的 Shell 命令挂住，界面也能自愈
			try {
				if (!this.pollId) { this.pollId = setInterval(function () { self.onPoll(); }, 1000); }
				if (!this.tickId) { this.tickId = setInterval(function () { self.onTick(); }, 1000); }
				if (!this.uiId) { this.uiId = setInterval(function () { self.onUiTick(); }, 200); }
				if (!this.playId) { this.playId = setInterval(function () { self.onPlayTick(); }, 33); }
				if (!this.statId) { this.statId = setInterval(function () { self.onPlayStat(); }, 100); }
			} catch (e0) {
				this.initError = '定时器启动失败';
			}
			// 看门狗：3 秒后无论如何让界面可用
			setTimeout(function () {
				if (!self.ready) {
					self.ready = true;
					if (!self.initError) { self.initError = '后台命令无响应，录制功能可能不可用'; }
				}
			}, 3000);
			try {
				var r = await this.run('mkdir -p ' + BASE_DIR + ' && rm -rf ' + PV_DIR + ' && test -w ' + BASE_DIR + ' && echo DIR_OK');
				if (r === '') {
					this.initError = 'Shell 无响应，命令没有返回';
					this.showNotice(this.initError, true);
				} else if (r.indexOf('DIR_OK') < 0) {
					this.initError = '录制目录不可写：' + BASE_DIR;
					this.showNotice(this.initError, true);
				} else {
					var cur = (await this.run('cat ' + VER_FILE + ' 2>/dev/null')).trim();
					if (cur !== DAEMON_VERSION) {
						var w = await this.writeDaemon();
						if (!w) { this.showNotice('后台脚本写入失败', true); }
					}
					await this.readStatus();
					await this.listFiles();
				}
			} catch (e) {
				this.initError = '初始化失败：' + (e && e.message ? e.message : e);
				this.showNotice(this.initError, true);
			}
			this.ready = true;
		},
		async writeDaemon() {
			var head = 'cat > ' + SCRIPT_FILE + " <<'RECORDER_SCRIPT_EOF'\n";
			var tail = '\nRECORDER_SCRIPT_EOF\nchmod 755 ' + SCRIPT_FILE + ' && printf %s ' + DAEMON_VERSION + ' > ' + VER_FILE + ' && echo SCRIPT_OK';
			var out = await this.run(head + SCRIPT_BODY + tail);
			return out.indexOf('SCRIPT_OK') >= 0;
		},
		async writeValue(v) {
			var out = await this.run('mkdir -p ' + BASE_DIR + ' && echo ' + v + ' > ' + VALUE_FILE + ' && cat ' + VALUE_FILE);
			return out.indexOf(v) >= 0;
		},
		async launchDaemon() {
			var cmd = 'cd ' + BASE_DIR + ' || exit; '
				+ 'if [ -f ' + PID_FILE + ' ]; then P=$(cat ' + PID_FILE + '); kill -0 "$P" 2>/dev/null && { echo ALREADY; exit 0; }; rm -f ' + PID_FILE + '; fi; '
				+ 'SH=/bin/sh; [ -x /bin/bash ] && SH=/bin/bash; '
				+ 'if command -v setsid >/dev/null 2>&1; then setsid "$SH" ' + SCRIPT_FILE + ' >/dev/null 2>&1 </dev/null & echo FORKED; '
				+ 'else nohup "$SH" ' + SCRIPT_FILE + ' >/dev/null 2>&1 </dev/null & echo FORKED; fi';
			var out = await this.run(cmd);
			return out.indexOf('FORKED') >= 0 || out.indexOf('ALREADY') >= 0;
		},
		async readStatus() {
			var c = 'cd ' + BASE_DIR + ' 2>/dev/null || exit; '
				+ 'V=0; [ -f value.txt ] && read V < value.txt; '
				+ 'D=0; if [ -f record_daemon.pid ]; then P=$(cat record_daemon.pid); kill -0 "$P" 2>/dev/null && D=1; fi; '
				+ 'F=0; if [ -f ffmpeg.pid ]; then Q=$(cat ffmpeg.pid); kill -0 "$Q" 2>/dev/null && F=1; fi; '
				+ 'S=0; [ -f record_start.txt ] && read S < record_start.txt; '
				+ 'L=""; [ -f last_record.txt ] && read L < last_record.txt; '
				+ 'M=$(grep MemTotal /proc/meminfo | tr -s " " | cut -d" " -f2); '
				+ 'A=$(grep MemAvailable /proc/meminfo | tr -s " " | cut -d" " -f2); '
				+ 'K=$(df -k /userdisk 2>/dev/null | tail -n 1 | tr -s " " | cut -d" " -f4); '
				+ 'E=""; [ -f last_error.txt ] && E=$(head -n 1 last_error.txt 2>/dev/null | tr -d "\r"); '
				+ 'echo "V=$V"; echo "D=$D"; echo "F=$F"; echo "S=$S"; echo "L=$L"; echo "M=$M"; echo "A=$A"; echo "K=$K"; echo "E=$E"';
			var out = await this.run(c);
			this.applyStatus(out);
		},
		applyStatus(txt) {
			var map = {};
			var lines = txt.split('\n');
			for (var i = 0; i < lines.length; i++) {
				var p = lines[i].indexOf('=');
				if (p > 0) { map[lines[i].slice(0, p).trim()] = lines[i].slice(p + 1).trim(); }
			}
			this.value = map['V'] === '1' ? 1 : 0;
			this.daemonAlive = map['D'] === '1';
			this.ffAlive = map['F'] === '1';
			this.startTs = parseInt(map['S'], 10) || 0;
			var mt = parseInt(map['M'], 10) || 0;
			var ma = parseInt(map['A'], 10) || 0;
			this.memTotal = Math.round(mt / 1024);
			this.memAvail = Math.round(ma / 1024);
			this.diskFree = parseInt(map['K'], 10) || 0;
			this.lastError = (map['E'] || '').slice(0, 90);

			var lr = map['L'] || '';
			var lb = lr.indexOf('/') >= 0 ? lr.slice(lr.lastIndexOf('/') + 1) : lr;
			if (lb && lb !== this.lastSeen) {
				var wasBusy = this.phase === 'stopping' || this.phase === 'recording';
				this.lastSeen = lb;
				if (wasBusy) { this.showNotice('已保存 ' + lb); this.refreshListSoon(); }
			}

			var ph = 'idle';
			if (this.value === 1) {
				ph = (this.ffAlive || this.daemonAlive) ? 'recording' : 'starting';
			} else if (this.daemonAlive) {
				ph = 'stopping';
			}
			this.phase = ph;
			if (ph === 'starting' || ph === 'stopping') {
				if (this.busyUntil < Date.now() + 400) { this.busyUntil = Date.now() + 400; }
			}
		},
		async listFiles() {
			var c = 'cd ' + BASE_DIR + ' 2>/dev/null || exit; '
				+ 'for f in rec_*.mp4; do [ -f "$f" ] || continue; s=$(stat -c %s "$f" 2>/dev/null); echo "$f|$s"; done';
			var out = await this.run(c);
			var rows = out.split('\n');
			var list = [];
			for (var i = 0; i < rows.length; i++) {
				var ln = rows[i].trim();
				if (!ln || ln.indexOf('|') < 0) { continue; }
				var f = ln.slice(0, ln.indexOf('|'));
				var sz = parseInt(ln.slice(ln.indexOf('|') + 1), 10) || 0;
				list.push({ name: f, size: sz, sizeText: fmtBytes(sz), out: false });
			}
			list.sort(function (a, b) {
				if (a.name < b.name) { return 1; }
				if (a.name > b.name) { return -1; }
				return 0;
			});
			this.files = list;
			this.filesKey = this.filesKey + 1;
			this.listOn = false;
			var self2 = this;
			setTimeout(function () { self2.listOn = true; }, 40);
		},
		refreshListSoon() {
			var self = this;
			setTimeout(function () { if (self.view !== 'player') { self.listFiles(); } }, 600);
		},
		onTick() {
			var base = this.startTs;
			if (this.phase === 'recording' && base > 0) {
				var now = Math.floor(Date.now() / 1000);
				this.elapsed = now - base;
				if (this.elapsed < 0) { this.elapsed = 0; }
			} else if (this.phase === 'starting') {
				this.elapsed = 0;
			} else if (this.phase === 'idle') {
				this.elapsed = 0;
			}
		},
		onUiTick() {
			if (this.busyUntil > Date.now() + 600 && (this.phase === 'starting' || this.phase === 'stopping')) {
				this.busyUntil = Date.now() + 600;
			}
			if (!this.stageOn && this.switchAt > 0 && Date.now() - this.switchAt > 700) {
				this.switchSeq = this.switchSeq + 1;
				this.stageOn = true;
			}
			if (this.showDelete && !this.mdOn && this.mdAt > 0 && Date.now() - this.mdAt > 500) {
				this.mdOn = true;
			}
			var b = (Date.now() < this.busyUntil) || this.phase === 'starting' || this.phase === 'stopping';
			if (b !== this.busy) { this.busy = b; }
			var nb = (Math.floor(Date.now() / 600) % 2) === 1 ? 1 : 0;
			if (nb !== this.beat) { this.beat = nb; }
			if (this.pressed && Date.now() - this.pressAt > 900) { this.pressed = ''; }
			if (this.pressedRow && Date.now() - this.pressAt > 900) { this.pressedRow = ''; }
		},
		async onPoll() {
			if (this.view === 'player') { return; }
			await this.readStatus();
			if (this.value === 1 && !this.daemonAlive) {
				var now = Date.now();
				if (now - this.lastRelaunch > 8000) {
					this.lastRelaunch = now;
					this.showNotice('录制中断，正在恢复', true);
					await this.launchDaemon();
				}
			}
			if (this.view === 'studio' && this.memAvail > 0 && this.memAvail < 90) {
				await this.cleanRam();
			}
		},
		async cleanRam() {
			await this.run('sync; echo 3 > /proc/sys/vm/drop_caches 2>/dev/null; echo OK');
			this.showNotice('已清理内存缓存');
			await this.wait(200);
			await this.readStatus();
		},
		async startRec() {
			this.phase = 'starting';
			this.lastError = '';
			await this.run('cd ' + BASE_DIR + ' && rm -f session.txt record_start.txt last_error.txt 2>/dev/null; echo CLEARED');
			var ok = await this.writeValue(1);
			if (!ok) {
				this.phase = 'idle';
				this.busyUntil = Date.now() + 300;
				this.showNotice('写入 value.txt 失败', true);
				return;
			}
			await this.launchDaemon();
			await this.wait(1000);
			await this.readStatus();
			if (this.phase === 'recording') {
				this.busyUntil = Date.now() + 1000;
				this.showNotice('开始录制');
			} else {
				this.busyUntil = Date.now() + 2600;
			}
		},
		async stopRec() {
			this.phase = 'stopping';
			this.busyUntil = Date.now() + 6000;
			await this.writeValue(0);
			await this.wait(1200);
			await this.readStatus();
			if (this.phase === 'idle') {
				await this.listFiles();
			}
			this.busyUntil = Date.now() + 1400;
		},
		async toggleRecord() {
			if (!this.guardTap()) { return; }
			if (this.busy) { return; }
			if (this.phase === 'starting' || this.phase === 'stopping') {
				this.busyUntil = Date.now() + 1500;
				return;
			}
			if (!this.ready) { this.showNotice('正在初始化，请稍候', true); return; }
			this.busy = true;
			this.busyUntil = Date.now() + 4000;
			if (this.recording) {
				await this.stopRec();
			} else {
				await this.startRec();
			}
		},
		switchView(v) {
			if (this.view === v) { return; }
			var self = this;
			this.switchSeq = this.switchSeq + 1;
			var seq = this.switchSeq;
			this.switchAt = Date.now();
			this.stageOn = false;
			setTimeout(function () {
				if (seq !== self.switchSeq) { return; }
				self.view = v;
				self.stageOn = false;
				setTimeout(function () {
					if (seq !== self.switchSeq) { return; }
					self.stageOn = true;
				}, 20);
			}, 200);
		},
		async onOpenFiles() {
			if (!this.guardTap()) { return; }
			if (this.busy) { return; }
			this.switchView('files');
			await this.listFiles();
		},
		onBack() {
			if (!this.guardTap()) { return; }
			if (this.view === 'player') { this.closePlayer(); return; }
			this.switchView('studio');
			this.readStatus();
		},
		async onRefresh() {
			if (!this.guardTap()) { return; }
			if (this.refreshSpin) { return; }
			this.refreshSpin = 'spin';
			var self = this;
			await this.listFiles();
			setTimeout(function () { self.refreshSpin = 'spin-snap'; }, 620);
			setTimeout(function () { self.refreshSpin = ''; }, 660);
		},
		askDelete(f) {
			if (!this.guardTap()) { return; }
			this.mdAt = Date.now();
			this.deleteName = f.name;
			this.showDelete = true;
			this.mdOn = false;
			var self = this;
			setTimeout(function () { self.mdOn = true; }, 24);
		},
		cancelDelete() {
			if (!this.guardTap()) { return; }
			this.mdOn = false;
			var self = this;
			setTimeout(function () { self.showDelete = false; }, 180);
		},
		async confirmDelete() {
			if (!this.guardTap()) { return; }
			var name = this.deleteName;
			var self = this;
			this.mdOn = false;
			this.showDelete = false;
			for (var i = 0; i < this.files.length; i++) {
				if (this.files[i].name === name) { this.files[i].out = true; }
			}
			await this.run('rm -f ' + BASE_DIR + '/' + name + ' && echo OK');
			setTimeout(function () { self.listFiles(); self.showNotice('已删除 ' + name); }, 240);
		},
		async onExit() {
			if (!this.guardTap()) { return; }
			if (this.busy) { return; }
			if (this.phase === 'starting' || this.phase === 'stopping') { this.showNotice('请等待当前操作完成', true); return; }
			if (this.phase === 'recording') {
				this.showNotice('录制中，退出后继续在后台录制');
				await this.wait(600);
			}
			this.pressed = '';
			this.stageOn = false;
			await this.wait(320);
			try { this.$falcon.$app.finish(); } catch (e1) { try { this.$app.finish(); } catch (e2) { this.showNotice('退出失败', true); } }
		},
		async probe(path) {
			var out = await this.run('ffmpeg -hide_banner -i "' + path + '" </dev/null');
			var d = 0;
			var w = 0;
			var h = 0;
			var m = out.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
			if (m) {
				d = parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseFloat(m[3]);
			}
			var v = out.match(/(\d{2,4})x(\d{2,4})/);
			if (v) {
				w = parseInt(v[1], 10);
				h = parseInt(v[2], 10);
			}
			return { duration: d, w: w, h: h, portrait: h > w };
		},
		async startPump(ss) {
			var vf = 'fps=' + PLAY_FPS + ',scale=560:-2';
			if (this.playPortrait) { vf = 'transpose=2,' + vf; }
			var cmd = 'mkdir -p ' + PV_DIR + ' && cd ' + PV_DIR + ' && rm -f f*.jpg && '
				+ '(nice -n 5 ffmpeg -hide_banner -loglevel error -nostdin -threads 2 -re -ss ' + ss + ' -i "' + this.playPath + '" -vf "' + vf + '" -q:v 5 -y f%05d.jpg </dev/null >> ffmpeg.log 2>&1 & echo $!)';
			var out = await this.run(cmd);
			var pid = parseInt(out.replace(/[^0-9]/g, ''), 10);
			this.playPid = isFinite(pid) ? pid : 0;
			this.playShow = 0;
			this.playMax = 0;
			this.playEnded = false;
			this.frameOn = false;
		},
		async stopPump() {
			var pid = this.playPid;
			this.playPid = 0;
			if (pid > 0) {
				var self = this;
				this.run('kill -STOP ' + pid + ' 2>/dev/null; kill -TERM ' + pid + ' 2>/dev/null; echo OK');
				setTimeout(function () {
					self.run('kill -KILL ' + pid + ' 2>/dev/null; echo OK');
				}, 600);
			}
		},
		async openPlayer(f) {
			if (!this.guardTap()) { return; }
			if (this.recording) { this.showNotice('录制中无法播放', true); return; }
			this.playName = f.name;
			this.playPath = BASE_DIR + '/' + f.name;
			this.switchView('player');
			this.playTotal = 0;
			this.playPos = 0;
			this.playPlaying = false;
			this.playState = '加载中';
			this.frameSrc = '';
			this.frameOn = false;
			this.playSeekBase = 0;
			this.seeking = false;
			this.seekDraft = 0;
			var info = await this.probe(this.playPath);
			this.playPortrait = !!info.portrait;
			this.playTotal = info.duration;
			if (!(info.duration > 0)) {
				this.playState = '无法读取视频';
				this.showNotice('无法解析视频信息', true);
				return;
			}
			await this.startPump(0);
			this.playPlaying = true;
			this.playState = '';
		},
		onFrameLoad(e) {
			if (e && e.success === false) { return; }
			if (!this.frameOn) { this.frameOn = true; }
		},
		onPlayTick() {
			if (this.view !== 'player') { return; }
			if (this.seeking) {
				if (this.seekTouchAt > 0 && Date.now() - this.seekTouchAt > 1200) { this.seeking = false; this.seekTouchAt = 0; }
				return;
			}
			this.seekDraft = this.clampSeek(Math.round(this.playPos));
			if (!this.playPlaying) { return; }
			if (this.playPid && this.playShow >= this.playMax) { return; }
			this.playShow = this.playShow + 1;
			this.frameSrc = 'file://' + PV_DIR + '/f' + pad5(this.playShow) + '.jpg';
			this.playPos = this.playSeekBase + (this.playShow - 1) / PLAY_FPS;
			if (this.playPos > this.playTotal) { this.playPos = this.playTotal; }
		},
		async onPlayStat() {
			if (this.view !== 'player' || !this.playPid || this.seeking) { return; }
			this.pvPoll = this.pvPoll + 1;
			var out = await this.run('cd ' + PV_DIR + ' 2>/dev/null || exit; ls f*.jpg 2>/dev/null | tail -n 1');
			var nm = out.trim();
			if (nm && nm.charAt(0) === 'f') {
				var n = parseInt(nm.slice(1), 10);
				if (isFinite(n) && n > this.playMax) { this.playMax = n; }
			}
			if (this.pvPoll % 40 === 0) {
				await this.run('cd ' + PV_DIR + ' 2>/dev/null || exit; n=$(ls f*.jpg 2>/dev/null | wc -l); if [ "$n" -gt 120 ]; then ls f*.jpg 2>/dev/null | head -n $((n-120)) | xargs -r rm -f; fi; echo OK');
			}
			if (this.pvPoll % 20 === 0) {
				var al = await this.run('kill -0 ' + this.playPid + ' 2>/dev/null && echo ALIVE || echo DEAD');
				if (al.indexOf('ALIVE') < 0 && this.playShow >= this.playMax && this.playMax > 0) {
					this.playPlaying = false;
					this.playEnded = true;
					this.playState = '播放结束';
				}
			}
		},
		async togglePlay() {
			if (!this.guardTap()) { return; }
			if (this.playEnded) {
				this.playEnded = false;
				this.playState = '';
				this.playSeekBase = 0;
				this.playPos = 0;
				await this.startPump(0);
				this.playPlaying = true;
				return;
			}
			if (this.playPlaying) {
				this.playPlaying = false;
				this.playState = '';
				if (this.playPid > 0) { await this.run('kill -STOP ' + this.playPid + ' 2>/dev/null; echo OK'); }
			} else {
				this.playPlaying = true;
				this.playState = '';
				if (this.playPid > 0) { await this.run('kill -CONT ' + this.playPid + ' 2>/dev/null; echo OK'); }
			}
		},
		seekNum(v) {
			var x = v;
			if (x && typeof x === 'object') {
				if (x.value !== undefined && x.value !== null) { x = x.value; }
				else if (x.progress !== undefined && x.progress !== null) { x = x.progress; }
				else if (x.detail && x.detail.value !== undefined) { x = x.detail.value; }
			}
			var n = Number(x);
			if (!isFinite(n)) { return -1; }
			return n;
		},
		async onSeeking(v) {
			var t = this.seekNum(v);
			if (t < 0) { return; }
			this.seeking = true;
			this.seekTouchAt = Date.now();
			this.seekDraft = this.clampSeek(t);
			this.playPos = this.seekDraft;
		},
		onSeekTouch() {
			this.seeking = true;
			this.seekTouchAt = Date.now();
			this.seekDraft = this.clampSeek(Math.round(this.playPos));
		},
		onSeekTouchEnd() {
			this.seekTouchAt = 0;
		},
		clampSeek(t) {
			var m = Math.round(this.playTotal);
			var n = Math.round(Number(t));
			if (!isFinite(n)) { n = 0; }
			if (n < 0) { n = 0; }
			if (m > 0 && n > m) { n = m; }
			return n;
		},
		async onSeek(v) {
			var sv = this.seekNum(v);
			if (sv < 0) { sv = this.seekDraft; }
			this.seekTouchAt = 0;
			var t = this.clampSeek(sv);
			this.seeking = false;
			this.seekDraft = t;
			if (Math.abs(t - (this.playSeekBase + this.playShow / PLAY_FPS)) < 1.5) { return; }
			var wasPlaying = this.playPlaying;
			this.playPlaying = false;
			this.playPos = t;
			this.playState = '定位中';
			this.playShow = 0;
			this.playMax = 0;
			this.frameSrc = '';
			this.frameOn = false;
			this.playEnded = false;
			await this.stopPump();
			this.playSeekBase = t;
			await this.startPump(Math.round(t * 10) / 10);
			this.playState = '';
			this.playPlaying = wasPlaying;
		},
		closePlayer() {
			var pid = this.playPid;
			var self = this;
			this.playPid = 0;
			this.playPlaying = false;
			this.seeking = false;
			this.frameSrc = '';
			this.playState = '';
			this.playPos = 0;
			this.playTotal = 0;
			this.playEnded = false;
			this.switchView('files');
			if (pid > 0) {
				this.run('kill -STOP ' + pid + ' 2>/dev/null; kill -TERM ' + pid + ' 2>/dev/null; sleep 1; kill -KILL ' + pid + ' 2>/dev/null; echo OK');
			}
			this.run('rm -rf ' + PV_DIR + '; echo OK');
			setTimeout(function () {
				self.readStatus();
				self.listFiles();
			}, 300);
		}
	}
};
</script>

<style>
.root {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	background-color: #202020;
}

.hit {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	background-color: rgba(0, 0, 0, 0.01);
}

.stage {
	position: absolute;
	left: 0;
	top: 44px;
	width: 100%;
	height: 236px;
	opacity: 1;
	transform: translateY(0px);
	transition: all 200ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 200ms;
	transition-timing-function: ease;
}

.stage.dim {
	opacity: 0.1;
	transform: translateY(10px);
}

.hdr {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 44px;
}

.hdr-line {
	position: absolute;
	left: 0;
	top: 43px;
	width: 100%;
	height: 1px;
	background-color: #2c2c2c;
}

.hdr-title {
	position: absolute;
	left: 2.137%;
	top: 0;
	width: 62%;
	height: 44px;
	line-height: 44px;
	font-size: 24px;
	font-weight: 700;
	color: #ffffff;
	text-overflow: ellipsis;
}

.hdr-ind {
	left: 6.197%;
	width: 58%;
}

.ibtn {
	position: absolute;
	top: 4px;
	width: 36px;
	height: 36px;
	border-radius: 18px;
	background-color: rgba(255, 255, 255, 0.07);
	transition: all 170ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 170ms;
	transition-timing-function: ease;
}

.ibtn-l {
	left: 1.068%;
}

.ibtn-f {
	left: 89.316%;
}

.ibtn-r {
	left: 94.017%;
}

.ibtn.pr {
	background-color: rgba(255, 255, 255, 0.22);
	transform: scale(0.88);
}

.ico20 {
	position: absolute;
	left: 8px;
	top: 8px;
	width: 20px;
	height: 20px;
}

.ico18 {
	position: absolute;
	left: 13px;
	top: 13px;
	width: 18px;
	height: 18px;
}

.ico16 {
	position: absolute;
	left: 8px;
	top: 8px;
	width: 16px;
	height: 16px;
}

.spin {
	transform: rotate(360deg);
	transition: all 620ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 620ms;
	transition-timing-function: ease;
}

.spin-snap {
	transform: rotate(0deg);
	transition: all 0ms linear;
	transition-property: opacity, transform, background-color;
	transition-duration: 0ms;
	transition-timing-function: linear;
}

.st-title {
	position: absolute;
	left: 2.137%;
	top: 8px;
	height: 32px;
	line-height: 32px;
	font-size: 24px;
	color: #ffffff;
}

.st-timer {
	position: absolute;
	left: 2.137%;
	top: 42px;
	height: 36px;
	line-height: 36px;
	font-size: 24px;
	font-weight: 700;
	color: #ffffff;
}

.st-last {
	position: absolute;
	left: 2.137%;
	top: 84px;
	width: 58%;
	height: 30px;
	line-height: 30px;
	font-size: 24px;
	color: #c5c5c5;
	text-overflow: ellipsis;
}

.st-mem {
	position: absolute;
	left: 2.137%;
	top: 118px;
	width: 46%;
	height: 30px;
	line-height: 30px;
	font-size: 24px;
	color: #c5c5c5;
}

.st-hint {
	position: absolute;
	left: 2.137%;
	top: 156px;
	width: 66%;
	height: 30px;
	line-height: 30px;
	font-size: 24px;
	color: #8f8f8f;
	text-overflow: ellipsis;
}

.rec-btn {
	position: absolute;
	left: 82.265%;
	top: 46px;
	width: 100px;
	height: 100px;
	border-radius: 50px;
	background-color: #2d2d2d;
	border-width: 1px;
	border-color: #3c3c3c;
	border-style: solid;
	transition: all 260ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 260ms;
	transition-timing-function: ease;
}

.rec-btn.is-rec {
	background-color: #f2555a;
	border-color: #ff8b8f;
}

.rec-btn.is-busy {
	background-color: #3f3f3f;
	border-color: #4c4c4c;
}

.rec-btn.is-pr {
	transform: scale(0.93);
}

.rec-ico {
	position: absolute;
	left: 30px;
	top: 30px;
	width: 40px;
	height: 40px;
	opacity: 1;
	transition: all 240ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 240ms;
	transition-timing-function: ease;
}

.rec-ico.off {
	opacity: 0.3;
}

.rec-ring {
	position: absolute;
	left: 81.624%;
	top: 40px;
	width: 112px;
	height: 112px;
	border-radius: 56px;
	border-width: 2px;
	border-color: rgba(242, 85, 90, 0.5);
	border-style: solid;
	opacity: 0.15;
	transform: scale(1);
	transition: all 700ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 700ms;
	transition-timing-function: ease;
}

.rec-ring.p1 {
	opacity: 0.55;
	transform: scale(1.08);
}

.rec-ring.p0 {
	opacity: 0.15;
	transform: scale(1);
}

.rec-label {
	position: absolute;
	left: 82.265%;
	top: 158px;
	width: 100px;
	height: 32px;
	line-height: 32px;
	font-size: 24px;
	text-align: center;
	color: #c5c5c5;
	opacity: 1;
	transition: all 240ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 240ms;
	transition-timing-function: ease;
}

.rec-label.live {
	color: #ff8a8e;
}

.rec-label.dim {
	opacity: 0.4;
	color: #6f6f6f;
}

.fl-list {
	position: absolute;
	left: 1.709%;
	top: 4px;
	width: 96.581%;
	height: 192px;
	opacity: 1;
	transition: all 220ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 220ms;
	transition-timing-function: ease;
}

.fl-list.dim {
	opacity: 0.15;
}

.row {
	position: relative;
	width: 100%;
	height: 44px;
	margin-bottom: 5px;
	border-radius: 14px;
	background-color: #2b2b2b;
	opacity: 1;
	transform: translateX(0px);
	transition: all 220ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 220ms;
	transition-timing-function: ease;
}

.row.pr {
	background-color: #383838;
}

.row.out {
	opacity: 0.1;
	transform: translateX(-28px);
}

.row-ico {
	position: absolute;
	left: 16px;
	top: 12px;
	width: 20px;
	height: 20px;
}

.row-name {
	position: absolute;
	left: 46px;
	top: 0;
	width: 40%;
	height: 44px;
	line-height: 44px;
	font-size: 24px;
	color: #ffffff;
	text-overflow: ellipsis;
}

.row-size {
	position: absolute;
	left: 46%;
	top: 0;
	width: 15%;
	height: 44px;
	line-height: 44px;
	font-size: 24px;
	color: #8f8f8f;
	text-align: right;
}

.row-main {
	position: absolute;
	left: 0;
	top: 0;
	width: 76%;
	height: 44px;
}

.row-btn {
	position: absolute;
	top: 6px;
	width: 32px;
	height: 32px;
	border-radius: 16px;
	background-color: rgba(255, 255, 255, 0.07);
	transition: all 170ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 170ms;
	transition-timing-function: ease;
}

.row-btn.pr {
	background-color: rgba(255, 255, 255, 0.24);
	transform: scale(0.86);
}

.row-play {
	left: 83.5%;
}

.row-del {
	left: 91.5%;
}

.fl-foot {
	position: absolute;
	left: 1.709%;
	top: 200px;
	height: 28px;
	line-height: 28px;
	font-size: 24px;
	color: #8f8f8f;
}

.empty-ico {
	position: absolute;
	left: 44.872%;
	top: 54px;
	width: 56px;
	height: 56px;
}

.empty-tx {
	position: absolute;
	left: 0;
	top: 122px;
	width: 100%;
	height: 30px;
	line-height: 30px;
	font-size: 24px;
	color: #8f8f8f;
	text-align: center;
}

.pv-video {
	position: absolute;
	left: 1.282%;
	top: 4px;
	width: 97.436%;
	height: 164px;
	border-radius: 14px;
	background-color: #000000;
	overflow: hidden;
}

.pv-img {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
}

.pv-seek-wrap {
	position: absolute;
	left: 2.137%;
	top: 168px;
	width: 95.726%;
	height: 36px;
}

.pv-seek {
	position: absolute;
	left: 0;
	top: 8px;
	width: 100%;
	height: 20px;
}

.pv-play {
	position: absolute;
	left: 2.137%;
	top: 200px;
	width: 32px;
	height: 32px;
	border-radius: 16px;
	background-color: rgba(255, 255, 255, 0.08);
	transition: all 170ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 170ms;
	transition-timing-function: ease;
}

.pv-play.pr {
	background-color: rgba(255, 255, 255, 0.24);
	transform: scale(0.86);
}

.pv-time {
	position: absolute;
	left: 6.4%;
	top: 200px;
	height: 32px;
	line-height: 32px;
	font-size: 24px;
	color: #c5c5c5;
}

.pv-name {
	position: absolute;
	left: 35.897%;
	top: 200px;
	width: 62%;
	height: 32px;
	line-height: 32px;
	font-size: 24px;
	color: #8f8f8f;
	text-align: right;
	text-overflow: ellipsis;
}

.md-mask {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	background-color: rgba(0, 0, 0, 0.55);
	opacity: 1;
	transition: all 200ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 200ms;
	transition-timing-function: ease;
}

.md-box {
	position: absolute;
	left: 31.838%;
	top: 58px;
	width: 340px;
	height: 142px;
	border-radius: 16px;
	background-color: #2b2b2b;
	border-width: 1px;
	border-color: #3d3d3d;
	border-style: solid;
	opacity: 1;
	transform: scale(1);
	transition: all 220ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 220ms;
	transition-timing-function: ease;
}

.md-box.off {
	opacity: 0.2;
	transform: scale(0.9);
}

.md-title {
	position: absolute;
	left: 24px;
	top: 20px;
	height: 32px;
	line-height: 32px;
	font-size: 24px;
	color: #ffffff;
}

.md-sub {
	position: absolute;
	left: 24px;
	top: 54px;
	width: 292px;
	height: 28px;
	line-height: 28px;
	font-size: 24px;
	color: #8f8f8f;
	text-overflow: ellipsis;
}

.md-btn {
	position: absolute;
	top: 94px;
	width: 140px;
	height: 34px;
	border-radius: 17px;
	transition: all 170ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 170ms;
	transition-timing-function: ease;
}

.md-cancel {
	left: 24px;
	background-color: #3a3a3a;
}

.md-ok {
	left: 176px;
	background-color: #d13438;
}

.md-btn.pr {
	transform: scale(0.93);
}

.md-tx {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 34px;
	line-height: 34px;
	font-size: 24px;
	text-align: center;
	color: #ffffff;
}

.toast {
	position: absolute;
	left: 20.085%;
	top: 50px;
	width: 59.829%;
	height: 38px;
	border-radius: 19px;
	background-color: #323232;
	border-width: 1px;
	border-color: #3f3f3f;
	border-style: solid;
	opacity: 0;
	transform: translateY(-16px);
	transition: all 220ms ease;
	transition-property: opacity, transform, background-color;
	transition-duration: 220ms;
	transition-timing-function: ease;
}

.toast.on {
	opacity: 1;
	transform: translateY(0px);
}

.toast-tx {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 36px;
	line-height: 36px;
	font-size: 24px;
	text-align: center;
	color: #ffffff;
}

.toast-tx.err {
	color: #ff9a9a;
}
</style>
