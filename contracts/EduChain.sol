// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/**
 * @title EduChain
 * @notice Secure Web3 Exam System with Payment, Sessions & ECDSA Validation
 * @dev ERC-721 Soulbound NFT certificates
 */
contract EduChain is ERC721URIStorage, ReentrancyGuard {

    using ECDSA for bytes32;

    // STATE VARIABLES
  

    address public immutable validator;
    address public immutable owner;

    uint256 public constant EXAM_FEE    = 0.01 ether;
    uint256 public constant MIN_SCORE   = 60;
    uint256 public constant MAX_ATTEMPTS = 3;
    uint256 public constant SESSION_TIMEOUT = 2 hours;

    uint256 private _tokenIdCounter;
    uint256 private _sessionCounter;

    // STRUCTS & MAPPINGS


    struct Student {
        bool hasPaid;
        bool activeSession;
        bool isCertified;
        bool isBanned;
        uint256 failedAttempts;
        uint256 currentSessionId;
        uint256 sessionStartTime;
        uint256 score;
        bytes32 resultHash;
    }

    mapping(address => Student) public students;
    mapping(address => uint256) public studentTokenId;
    mapping(uint256 => bool)    public usedSessions;

    // ============================================================
    // EVENTS
    // ============================================================

    event ExamFeePaid(address indexed student, uint256 sessionId, uint256 amount);
    event ResultSubmitted(address indexed student, uint256 score, uint256 sessionId, bytes32 resultHash);
    event CertificateMinted(address indexed student, uint256 indexed tokenId, string tokenURI);
    event AttemptFailed(address indexed student, uint256 failedAttempts);
    event StudentBanned(address indexed student);
    event FundsWithdrawn(address indexed owner, uint256 amount);

    // ============================================================
    // MODIFIERS
    // ============================================================

    modifier onlyValidator() {
        require(msg.sender == validator, "EduChain: not validator");
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "EduChain: not owner");
        _;
    }

    modifier notCertified(address student) {
        require(!students[student].isCertified, "EduChain: already certified");
        _;
    }

    modifier notBanned(address student) {
        require(!students[student].isBanned, "EduChain: student is banned");
        _;
    }

    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    constructor(address _validator) ERC721("EduChain Certificate", "EDU") {
        require(_validator != address(0), "EduChain: invalid validator");
        validator = _validator;
        owner = msg.sender;
    }

    // ============================================================
    // PAY EXAM FEE
    // ============================================================

    /**
     * @notice Student pays exam fee to start a session
     */
    function payExamFee()
        external
        payable
        notCertified(msg.sender)
        notBanned(msg.sender)
        nonReentrant
    {
        // CHECKS
        require(msg.value == EXAM_FEE, "EduChain: incorrect exam fee");
        require(!students[msg.sender].hasPaid, "EduChain: already paid");

        // EFFECTS
        _sessionCounter++;
        uint256 sessionId = _sessionCounter;

        students[msg.sender].hasPaid        = true;
        students[msg.sender].activeSession  = true;
        students[msg.sender].currentSessionId = sessionId;
        students[msg.sender].sessionStartTime = block.timestamp;

        // Transfer fee to owner
        (bool success, ) = payable(owner).call{value: msg.value}("");
        require(success, "EduChain: fee transfer failed");

        emit ExamFeePaid(msg.sender, sessionId, msg.value);
    }

    // ============================================================
    // SUBMIT RESULT
    // ============================================================

    /**
     * @notice Validator submits signed result for student
     */
    function submitResult(
        address student,
        uint256 sessionId,
        uint256 score,
        bytes32 resultHash,
        bytes calldata signature,
        string calldata tokenURI
    )
        external
        onlyValidator
        notCertified(student)
        notBanned(student)
        nonReentrant
    {
        // CHECKS
        require(student != address(0),               "EduChain: invalid address");
        require(score <= 100,                         "EduChain: invalid score");
        require(students[student].hasPaid,            "EduChain: student has not paid");
        require(students[student].activeSession,      "EduChain: no active session");
        require(students[student].currentSessionId == sessionId, "EduChain: invalid session");
        require(!usedSessions[sessionId],             "EduChain: session already used");
        require(
            block.timestamp <= students[student].sessionStartTime + SESSION_TIMEOUT,
            "EduChain: session expired"
        );

        // Verify ECDSA signature
        bytes32 messageHash = keccak256(abi.encodePacked(student, sessionId, score, resultHash));
        bytes32 ethHash = MessageHashUtils.toEthSignedMessageHash(messageHash);
        address recovered = ECDSA.recover(ethHash, signature);
        require(recovered == validator, "EduChain: invalid signature");

        // EFFECTS
        usedSessions[sessionId]           = true;
        students[student].hasPaid         = false;
        students[student].activeSession   = false;
        students[student].resultHash      = resultHash;

        if (score < MIN_SCORE) {
            students[student].failedAttempts += 1;
            students[student].score = score;

            emit AttemptFailed(student, students[student].failedAttempts);

            if (students[student].failedAttempts >= MAX_ATTEMPTS) {
                students[student].isBanned = true;
                emit StudentBanned(student);
            }
            return;
        }

        // Passed
        students[student].score       = score;
        students[student].isCertified = true;

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        studentTokenId[student] = tokenId;

        emit ResultSubmitted(student, score, sessionId, resultHash);

        // INTERACTIONS
        _safeMint(student, tokenId);
        _setTokenURI(tokenId, tokenURI);

        emit CertificateMinted(student, tokenId, tokenURI);
    }

    // ============================================================
    // WITHDRAW
    // ============================================================

    /**
     * @notice Owner withdraws any remaining contract balance
     */
    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "EduChain: no funds");

        emit FundsWithdrawn(owner, balance);

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "EduChain: withdrawal failed");
    }

    // ============================================================
    // VIEW FUNCTIONS
    // ============================================================

    function checkCertified(address student) external view returns (bool) {
        return students[student].isCertified;
    }

    function isBanned(address student) external view returns (bool) {
        return students[student].isBanned;
    }

    function hasPaid(address student) external view returns (bool) {
        return students[student].hasPaid;
    }

    function getFailedAttempts(address student) external view returns (uint256) {
        return students[student].failedAttempts;
    }

    function getSessionId(address student) external view returns (uint256) {
        return students[student].currentSessionId;
    }

    function getStudent(address student)
        external view
        returns (uint256 score, bool certified, bool banned, bool paid, uint256 failedAttempts)
    {
        Student memory s = students[student];
        return (s.score, s.isCertified, s.isBanned, s.hasPaid, s.failedAttempts);
    }

    // ============================================================
    // SOULBOUND
    // ============================================================

    function transferFrom(address, address, uint256)
        public pure override(ERC721, IERC721) {
        revert("EduChain: non-transferable");
    }

    function approve(address, uint256)
        public pure override(ERC721, IERC721) {
        revert("EduChain: non-transferable");
    }

    function setApprovalForAll(address, bool)
        public pure override(ERC721, IERC721) {
        revert("EduChain: non-transferable");
    }
}